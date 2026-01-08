import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../../styles/pages/user/AIGenerateSet.css";

const API_BASE = "http://localhost:3000/api/ai";

export default function AIGenerateSet() {
  const navigate = useNavigate();

  const [file, setFile] = useState(null);
  const [fileName, setFileName] = useState("");
  const [loading, setLoading] = useState(false);
  const [flashcards, setFlashcards] = useState([]);
  const [error, setError] = useState("");

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    setFile(selectedFile);
    setFileName(selectedFile ? selectedFile.name : "");
  };

  const handleGenerate = async () => {
    if (!file || loading) return;

    setLoading(true);
    setError("");
    setFlashcards([]);

    try {
      const formData = new FormData();
      formData.append("pdf", file);

      const pdfRes = await fetch(`${API_BASE}/pdf-to-text`, {
        method: "POST",
        body: formData,
      });

      if (!pdfRes.ok) throw new Error("PDF verwerken mislukt");

      const { text } = await pdfRes.json();

      const aiRes = await fetch(`${API_BASE}/generate-flashcards`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });

      if (!aiRes.ok) throw new Error("AI generatie mislukt");

      const aiData = await aiRes.json();
      setFlashcards(aiData.flashcards || []);
    } catch (err) {
      setError(err.message);
      setFile(null);
      setFileName("");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ai-generate-page">
      <div className="ai-container">

        {/* 🔙 Terugknop */}
        <button className="ai-back-btn" onClick={() => navigate("/user/dashboard")}>
          ← Terug naar dashboard
        </button>

        <h1 className="ai-title">AI Flashcards via PDF</h1>

        <div className="ai-upload">
          <input
            type="file"
            accept="application/pdf"
            onChange={handleFileChange}
            id="pdf-upload"
            hidden
          />

          <label htmlFor="pdf-upload" className="ai-file-label">
            Kies PDF bestand
          </label>

          <span className="ai-file-name">
            {fileName || "Geen bestand gekozen"}
          </span>

          <button onClick={handleGenerate} disabled={loading || !file}>
            {loading ? "Bezig..." : "Genereer Flashcards"}
          </button>
        </div>

        {error && <p className="ai-error">{error}</p>}

        {flashcards.length > 0 && (
          <>
            <h2 className="ai-subtitle">Gegenereerde flashcards</h2>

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
    </div>
  );
}
