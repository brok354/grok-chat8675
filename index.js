import { useState } from "react";

export default function Home() {
  const [messages, setMessages] = useState([
    { role: "assistant", content: "Bonjour ! Posez-moi vos questions, je suis Grok 2.5, à votre service." }
  ]);
  const [input, setInput] = useState("");
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Synthèse vocale
  const speak = (text) => {
    if (!window.speechSynthesis) return;
    setIsSpeaking(true);
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "fr-FR";
    utterance.rate = 1;
    utterance.onend = () => setIsSpeaking(false);
    speechSynthesis.speak(utterance);
  };

  // Envoyer message utilisateur, récupérer réponse, lire à voix haute
  const sendMessage = async () => {
    if (!input.trim()) return;
    const userMessage = { role: "user", content: input };
    setMessages((msgs) => [...msgs, userMessage]);
    setInput("");

    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: input }),
    });
    const data = await res.json();
    if (data.content) {
      const assistantMessage = { role: "assistant", content: data.content };
      setMessages((msgs) => [...msgs, assistantMessage]);
      speak(data.content);
    } else {
      const errorMessage = { role: "assistant", content: "Désolé, une erreur est survenue." };
      setMessages((msgs) => [...msgs, errorMessage]);
    }
  };

  return (
    <div style={{ maxWidth: 640, margin: "auto", padding: 20, fontFamily: "Arial, sans-serif" }}>
      <h1 style={{ textAlign: "center" }}>Chat Grok 2.5 avec Voix en Français</h1>
      <div style={{ border: "1px solid #ddd", borderRadius: 8, padding: 15, height: 400, overflowY: "auto", backgroundColor: "#f9f9f9" }}>
        {messages.map((msg, idx) => (
          <div key={idx} style={{ textAlign: msg.role === "user" ? "right" : "left", margin: "10px 0" }}>
            <div style={{ display: "inline-block", padding: "10px 15px", borderRadius: 20, backgroundColor: msg.role === "user" ? "#0b93f6" : "#e5e5ea", color: msg.role === "user" ? "white" : "black", maxWidth: "80%", wordBreak: "break-word" }}>
              {msg.content}
            </div>
          </div>
        ))}
      </div>

      <textarea
        rows="3"
        placeholder="Écrivez votre message ici..."
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={(e) => { if(e.key === "Enter" && !e.shiftKey){ e.preventDefault(); sendMessage(); } }}
        style={{ width: "100%", padding: 10, borderRadius: 8, border: "1px solid #ccc", resize: "none", marginTop: 10 }}
        disabled={isSpeaking}
      />
      <button
        onClick={sendMessage}
        disabled={isSpeaking || !input.trim()}
        style={{ marginTop: 10, width: "100%", padding: 12, backgroundColor: isSpeaking ? "#ccc" : "#0b93f6", color: "white", border: "none", borderRadius: 8, fontSize: 16, cursor: isSpeaking ? "not-allowed" : "pointer" }}
      >
        Envoyer et écouter
      </button>
    </div>
  );
}
