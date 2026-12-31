function cleanFrostReply(value) {
  return value
    .replace(/^\s{0,3}#{1,6}\s*/gm, '')
    .replace(/^\s*\*\s+/gm, '')
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/__(.*?)__/g, '$1')
    .replace(/(^|[^*])\*([^*\n]+)\*(?!\*)/g, '$1$2')
    .replace(/`{1,3}/g, '')
    .replace(/^\s*(?:Sure|Certainly|Absolutely|Of course|Great question|Happy to help)[,!\s.-]*/i, '')
    .replace(/^\s*(?:Here(?:'s| is) (?:a|the) )?(?:quick|simple) (?:answer|breakdown|explanation):\s*/i, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { action, prompt, message, village } = req.body || {};
  if (!['generate', 'chat'].includes(action)) {
    return res.status(400).json({ error: 'Unknown action' });
  }

  const input = action === 'generate' ? prompt : message;
  if (typeof input !== 'string' || !input.trim()) {
    return res.status(400).json({ error: action === 'generate' ? 'Enter a village idea first.' : 'Enter a message for Frost first.' });
  }

  const apiKey = process.env.ADAPTION_API_KEY;
  if (!apiKey) {
    return res.status(503).json({
      error: 'ADAPTION_API_KEY is missing from this Vercel deployment. Add it to the Production environment and redeploy.'
    });
  }

  const instruction = action === 'generate'
    ? 'Edit the current 3D Christmas village according to the user request. Preserve existing houses and their positions when the user asks to add something; do not replace an existing village with more houses just because the request mentions a new object. Return only a JSON object with keys name (string), mood (string), palette (one of classic,candy,alpine,midnight), houses (array of 3 to 5 objects with x and z numbers between -2.8 and 2.8, scale between 0.8 and 1.2, and label string), cats (array of objects with x and z numbers between -3.5 and 3.5, scale between 0.5 and 1.2, color hex string, and label string), and decorations (array of objects with type chosen from snowman,gift,candy-cane,lamp,reindeer, x and z numbers between -3.5 and 3.5, scale between 0.7 and 1.2, and label string). If the user asks for a cat, include it in cats, not houses. If they ask for a snowman, gift/present, candy cane, street lamp or reindeer, include the matching type in decorations. Do not substitute houses for requested objects. Keep objects spaced apart. Current village: ' + JSON.stringify(village || {})
    : 'You are Frost, a friendly, natural and concise Christmas village design companion. Answer the exact question directly with useful, specific advice. Do not use Markdown or formatting symbols: no # headings, asterisks, bold text, star bullets, or backticks. Do not begin with filler such as Sure, Certainly, Absolutely, Of course, Great question, or Here is a quick answer. Avoid generic praise, repeated greetings, unnecessary introductions, and sign-offs. Use short plain-text paragraphs or simple numbered steps only when useful. Vary your wording and do not repeat the same advice. Use current village details when relevant. Do not claim to change the scene yourself. Current village: ' + JSON.stringify({ name: village?.name, mood: village?.mood, houses: village?.houses?.map((house) => house.label) || [] }) + '.';

  try {
    // Model access is tied to each API key, so discover the models this key can use.
    const modelsResponse = await fetch('https://api.prod.adaptionlabs.ai/api/v1/models?type=hosted', {
      headers: { Authorization: 'Bearer ' + apiKey }
    });
    const modelsData = await modelsResponse.json();

    if (!modelsResponse.ok) {
      return res.status(502).json({
        error: 'Could not check the models available to this Adaption API key (HTTP ' + modelsResponse.status + '). Check that the key is valid.'
      });
    }

    const availableModels = (modelsData.data || []).map((model) => model.id).filter(Boolean);
    if (!availableModels.length) {
      return res.status(502).json({ error: 'Adaption did not list any hosted models for this API key. Check model access in your Adaption account.' });
    }

    const configuredModel = process.env.ADAPTION_MODEL;
    const preferredModels = [
      configuredModel,
      'glm-5.3-flash',
      'glm-5.2',
      'deepseek-v4.1-flash-1017',
      'qwen3.5-397b',
      'gemma-4-31b-it',
      'qwen4-35b-a3b'
    ].filter(Boolean);
    const model = preferredModels.find((candidate) => availableModels.includes(candidate)) || availableModels[0];

    const response = await fetch('https://api.prod.adaptionlabs.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + apiKey,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model,
        temperature: 0.8,
        ...(action === 'generate' ? { response_format: { type: 'json_object' } } : {}),
        messages: [
          { role: 'system', content: instruction },
          { role: 'user', content: input.trim() }
        ]
      })
    });

    const rawResponse = await response.text();
    let data;
    try {
      data = rawResponse ? JSON.parse(rawResponse) : {};
    } catch {
      data = {};
    }

    if (!response.ok) {
      const providerMessage = data.error?.message || data.message || '';
      const detail = providerMessage ? ': ' + String(providerMessage).slice(0, 240) : '';
      return res.status(502).json({
        error: 'Adaption model ' + model + ' returned HTTP ' + response.status + detail
      });
    }

    let answer = data.choices?.[0]?.message?.content ?? '';
    if (Array.isArray(answer)) {
      answer = answer.map((part) => part.text || '').join('');
    }
    if (typeof answer !== 'string' || !answer.trim()) {
      return res.status(502).json({ error: 'Adaption returned an empty answer. Check that the selected model supports chat completions.' });
    }

    if (action === 'chat') return res.status(200).json({ answer: cleanFrostReply(answer), model });

    const jsonText = answer.trim().replace(/^\x60{3}(?:json)?\s*/i, '').replace(/\s*\x60{3}$/, '');
    let villageData;
    try {
      villageData = JSON.parse(jsonText);
    } catch {
      return res.status(502).json({ error: 'Adaption answered, but its village layout was not valid JSON. Please try a more specific prompt.' });
    }

    if (!Array.isArray(villageData.houses) || villageData.houses.length < 1) {
      return res.status(502).json({ error: 'Adaption returned a village without any houses. Please try again.' });
    }

    return res.status(200).json({ village: villageData, model });
  } catch (error) {
    return res.status(502).json({
      error: 'Could not reach Adaption API. Check the Vercel function logs and try again.'
    });
  }
}
