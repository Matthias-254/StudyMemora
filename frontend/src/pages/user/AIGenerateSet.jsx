import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../../styles/pages/user/AIGenerateSet.css";

const API_BASE = "http://localhost:3000/api/ai";

export default function AIGenerateSet() {
  const navigate = useNavigate();

  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [flashcards, setFlashcards] = useState([]);
  const [error, setError] = useState("");

  const handleGenerate = async () => {
    if (!file) {
      setError("Upload eerst een PDF");
      return;
    }

    setLoading(true);
    setError("");
    setFlashcards([]);

    try {
      /* =========================
         1️⃣ PDF → TEKST
         ========================= */
      const formData = new FormData();
      formData.append("pdf", file);

      const pdfRes = await fetch(`${API_BASE}/pdf-to-text`, {
        method: "POST",
        body: formData,
      });

      if (!pdfRes.ok) {
        const text = await pdfRes.text(); // 👈 BELANGRIJK
        console.error("PDF BACKEND ERROR:", text);
        throw new Error("PDF verwerken mislukt");
      }

      const pdfData = await pdfRes.json();

      /* =========================
         2️⃣ TEKST → FLASHCARDS
         ========================= */
      const aiRes = await fetch(`${API_BASE}/generate-flashcards`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: pdfData.text }),
      });

      if (!aiRes.ok) {
        const text = await aiRes.text(); // 👈 BELANGRIJK
        console.error("AI BACKEND ERROR:", text);
        throw new Error("AI generatie mislukt");
      }

      const aiData = await aiRes.json();
      setFlashcards(aiData.flashcards || []);
    } catch (err) {
      console.error("FRONTEND ERROR:", err);
      setError(err.message || "Er ging iets mis");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ai-generate-page">
      <h1 className="ai-title">📄 AI Flashcards via PDF</h1>

      <div className="ai-upload">
        <input
          type="file"
          accept="application/pdf"
          onChange={(e) => setFile(e.target.files[0])}
        />

        <button onClick={handleGenerate} disabled={loading}>
          {loading ? "Genereren..." : "Genereer Flashcards"}
        </button>
      </div>

      {error && <p className="ai-error">❌ {error}</p>}

      {flashcards.length > 0 && (
        <>
          <h2 className="ai-subtitle">📚 Gegenereerde flashcards</h2>

          <div className="ai-results">
            {flashcards.map((card, i) => (
              <div key={i} className="ai-card">
                <strong>Vraag</strong>
                <p>{card.question}</p>

                <strong>Antwoord</strong>
                <p>{card.answer}</p>
              </div>
            ))}
          </div>

          <button
            className="ai-use-btn"
            onClick={() =>
              navigate("/user/makeset", { state: { flashcards } })
            }
          >
            Gebruik deze kaarten
          </button>
        </>
      )}
    </div>
  );
}
