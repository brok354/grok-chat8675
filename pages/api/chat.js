// pages/api/chat.js
export default async function handler(req, res) {
  const input = req.body.prompt;
  if (!input) {
    return res.status(400).json({ error: "Aucun prompt fourni" });
  }

  try {
    const response = await fetch("https://x.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.XAI_API_KEY || ""}`,
      },
      body: JSON.stringify({
        model: "grok-2-5-beta",
        messages: [{ role: "user", content: input }],
      }),
    });
    const data = await response.json();
    res.status(200).json({ content: data.choices[0].message.content });
  } catch (error) {
    res.status(500).json({ error: "Erreur serveur, veuillez réessayer." });
  }
}
