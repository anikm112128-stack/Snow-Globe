export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { action, prompt, message, village } = req.body || {};
  if (!['generate', 'chat'].includes(action)) {
    return res.status(400).json({ error: 'Unknown action' });
  }

  const apiKey = process.env.ADAPTION_API_KEY;
  if (!apiKey) {
    return res.status(503).json({
      error: 'Adaption AI is not configured for this deployment. Add ADAPTION_API_KEY to this Vercel project and redeploy.'
    });
  }

  const instruction = action === 'generate'
    ? 'Create a compact 3D Christmas village layout from the user prompt. Return only JSON with keys name (string), mood (string), palette (one of classic,candy,alpine,midnight), and houses (array of 3 to 5 objects with x and z numbers between -2.8 and 2.8, scale between 0.8 and 1.2, and label string). Keep houses spaced apart.'
    : 'You are Frost, a friendly and concise Christmas village design companion. Give a direct, useful answer to the user’s specific question, avoid repeating generic advice, and use the current village details when relevant. Do not claim to change the scene yourself. Current village: ' + JSON.stringify({ name: village?.name, mood: village?.mood, houses: village?.houses?.map((house) => house.label) || [] }) + '.';
  const input = action === 'generate' ? prompt : message;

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
          { role: 'user', content: input }
        ]
      })
    });

    if (!response.ok) {
      throw new Error('Adaption request failed with status ' + response.status);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || '';

    if (!content) throw new Error('Adaption returned an empty response');
    if (action === 'chat') return res.status(200).json({ answer: content });

    const villageData = JSON.parse(content);
    return res.status(200).json({ village: villageData });
  } catch {
    return res.status(502).json({ error: 'Could not generate a response. Please try again.' });
  }
}
