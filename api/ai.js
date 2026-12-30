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
    ? 'Create a compact 3D Christmas village layout from the user prompt. Return only a JSON object with keys name (string), mood (string), palette (one of classic,candy,alpine,midnight), and houses (array of 3 to 5 objects with x and z numbers between -2.8 and 2.8, scale between 0.8 and 1.2, and label string). Keep houses spaced apart.'
    : 'You are Frost, a friendly and concise Christmas village design companion. Answer the user’s specific question directly with useful, varied advice. Use the current village details when relevant. Do not claim to change the scene yourself. Current village: ' + JSON.stringify({ name: village?.name, mood: village?.mood, houses: village?.houses?.map((house) => house.label) || [] }) + '.';

  try {
    const response = await fetch('https://api.prod.adaptionlabs.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + apiKey,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: process.env.ADAPTION_MODEL || 'glm-5.3-flash',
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
        error: 'Adaption API returned HTTP ' + response.status + detail + '. Check ADAPTION_MODEL and that your API key has access to it.'
      });
    }

    let content = data.choices?.[0]?.message?.content ?? '';
    if (Array.isArray(content)) {
      content = content.map((part) => part.text || '').join('');
    }
    if (typeof content !== 'string' || !content.trim()) {
      return res.status(502).json({ error: 'Adaption returned an empty answer. Check that the selected model supports chat completions.' });
    }

    if (action === 'chat') return res.status(200).json({ answer: content.trim() });

    const jsonText = content.trim().replace(/^\x60{3}(?:json)?\s*/i, '').replace(/\s*\x60{3}$/, '');
    let villageData;
    try {
      villageData = JSON.parse(jsonText);
    } catch {
      return res.status(502).json({ error: 'Adaption answered, but its village layout was not valid JSON. Please try a more specific prompt.' });
    }

    if (!Array.isArray(villageData.houses) || villageData.houses.length < 1) {
      return res.status(502).json({ error: 'Adaption returned a village without any houses. Please try again.' });
    }

    return res.status(200).json({ village: villageData });
  } catch (error) {
    return res.status(502).json({
      error: error?.name === 'AbortError'
        ? 'Adaption took too long to respond. Please try again.'
        : 'Could not reach Adaption API from this deployment. Check the Vercel function logs and try again.'
    });
  }
}
