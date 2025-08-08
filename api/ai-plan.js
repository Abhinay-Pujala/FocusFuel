export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { userMessage } = await req.json ? await req.json() : req.body;

  if (!userMessage) {
    return res.status(400).json({ error: 'No message provided' });
  }

  const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: "mistralai/mixtral-8x7b",
      messages: [
        {
          role: "system",
          content: "You are FocusFuel AI, a motivational productivity assistant...",
        },
        {
          role: "user",
          content: userMessage,
        }
      ],
    }),
  });

  const data = await response.json();
  const aiResponse = data.choices?.[0]?.message?.content;

  return res.status(200).json({ reply: aiResponse });
}
