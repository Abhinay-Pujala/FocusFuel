export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { prompt } = req.body;

  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://focus-fuel-eta.vercel.app/",
        "X-Title": "FocusFuel AI"
      },
      body: JSON.stringify({
        model: "mistralai/mixtral-8x7b",  // Or whichever model you're using
        messages: [
          { role: "system", content: "You are a productivity planning assistant." },
          { role: "user", content: prompt }
        ]
      }),
    });

    const data = await response.json();

    if (data.choices && data.choices.length > 0) {
      res.status(200).json({ result: data.choices[0].message.content });
    } else {
      res.status(500).json({ error: "No response from model" });
    }

  } catch (err) {
    console.error("OpenRouter API Error:", err);
    res.status(500).json({ error: "Something went wrong" });
  }
}
