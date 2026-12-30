export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const { action, prompt, message, village } = req.body || {};
  if (!['generate', 'chat'].includes(action)) return res.status(400).json({ error: 'Unknown action' });

  if (!process.env.OPENAI_API_KEY) {
    if (action === 'chat') return res.status(200).json({ answer: 'For ' + (village?.name || 'your village') + ', try warm window lights, a small cocoa stand, a central Christmas tree, and a winding snowy path. Keep the colours consistent so the scene feels calm.' });
    return res.status(503).json({ error: 'AI is not configured yet' });
  }

  const instruction = action === 'generate'
    ? 'Create a compact 3D Christmas village layout from the user prompt. Return only JSON with keys name (string), mood (string), palette (one of classic,candy,alpine,midnight), and houses (array of 3 to 5 objects with x and z numbers between -2.8 and 2.8, scale between 0.8 and 1.2, and label string). Keep houses spaced apart.'
    : 'You are Frost, a friendly and concise Christmas village design companion. Give practical decoration and layout advice. Do not claim to change the scene yourself.';
  const input = action === 'generate' ? prompt : message;
  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + process.env.OPENAI_API_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
        temperature: 0.8,
        response_format: action === 'generate' ? { type: 'json_object' } : undefined,
        messages: [{ role: 'system', content: instruction }, { role: 'user', content: input }]
      })
    });
    if (!response.ok) throw new Error('AI provider request failed');
    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || '';
    if (action === 'chat') return res.status(200).json({ answer: content });
    const villageData = JSON.parse(content);
    return res.status(200).json({ village: villageData });
  } catch {
    return res.status(502).json({ error: 'Could not generate a response. Please try again.' });
  }
}
