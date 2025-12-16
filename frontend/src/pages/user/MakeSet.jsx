// frontend/src/pages/user/MakeSet.jsx
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../../styles/pages/user/MakeSet.css";

const API_URL = "http://localhost:3000/api/flashcard-sets";

const SUBJECTS = [
  "Nederlands",
  "Economie",
  "Wiskunde",
  "Natuurkunde",
  "Scheikunde",
  "Biologie",
  "Geschiedenis",
  "Aardrijkskunde",
  "Andere",
];

export default function MakeSet() {
  const navigate = useNavigate();

  // Set info
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  // Vak dropdown
  const [subject, setSubject] = useState("Nederlands");
  const [otherSubject, setOtherSubject] = useState("");

  // Zichtbaarheid
  const [visibility, setVisibility] = useState("private"); // "private" | "community"

  // Kaarten
  const [cards, setCards] = useState([
    { question: "", answer: "" },
    { question: "", answer: "" },
  ]);

  const subjectFinal = useMemo(() => {
    if (subject !== "Andere") return subject;
    return otherSubject.trim();
  }, [subject, otherSubject]);

  const updateCard = (index, field, value) => {
    setCards((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  };

  const addCard = () => {
    setCards((prev) => [...prev, { question: "", answer: "" }]);
  };

  const removeCard = (index) => {
    setCards((prev) => prev.filter((_, i) => i !== index));
  };

  const handleCancel = () => {
    // pas aan naar jouw echte route
    navigate("/dashboard");
  };

  const handleSave = async () => {
    const cleanedCards = cards
      .map((c) => ({
        question: (c.question || "").trim(),
        answer: (c.answer || "").trim(),
      }))
      .filter((c) => c.question.length > 0 || c.answer.length > 0);

    if (!title.trim()) {
      alert("Titel is verplicht.");
      return;
    }
    if (subject === "Andere" && !otherSubject.trim()) {
      alert("Vul het vak in bij 'Andere'.");
      return;
    }
    if (cleanedCards.length === 0) {
      alert("Minstens één kaart (vraag/antwoord) is verplicht.");
      return;
    }

    const payload = {
      title: title.trim(),
      description: (description || "").trim(),
      subject: subjectFinal || null,
      visibility, // "private" of "community"
      cards: cleanedCards,
    };

    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(text);
      }

      // succes: naar Mijn sets
      navigate("/my-sets");
    } catch (err) {
      console.error(err);
      alert("Opslaan mislukt. Check console/terminal voor details.");
    }
  };

  return (
    <div className="makeset-page">
      <div className="makeset-container">
        {/* LEFT: dropdown menu */}
        <aside className="makeset-sidebar">
          <div className="makeset-sidebar-title">Dropdownmenu</div>
          <div className="subject-list">
            {SUBJECTS.map((s) => (
              <button
                key={s}
                type="button"
                className={`subject-item ${subject === s ? "active" : ""}`}
                onClick={() => setSubject(s)}
              >
                {s}
              </button>
            ))}
          </div>
        </aside>

        {/* MIDDLE: main */}
        <main className="makeset-main">
          {/* Set info */}
          <section className="setinfo-card">
            <h1 className="setinfo-title">Set Informatie</h1>

            <div className="form-row">
              <label>Titel</label>
              <input
                className="input"
                placeholder="Bijv. Nederlandse grammatica"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            <div className="form-row">
              <label>Beschrijving</label>
              <textarea
                className="textarea"
                placeholder="Korte beschrijving van je set"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div className="inline-row">
              <div className="form-row">
                <label>Vak</label>
                <select
                  className="select"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                >
                  {SUBJECTS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>

                {subject === "Andere" && (
                  <input
                    className="input other-subject"
                    placeholder="Vul je vak in..."
                    value={otherSubject}
                    onChange={(e) => setOtherSubject(e.target.value)}
                  />
                )}
              </div>

              <div className="form-row">
                <label>Zichtbaarheid</label>
                <select
                  className="select"
                  value={visibility}
                  onChange={(e) => setVisibility(e.target.value)}
                >
                  <option value="private">Privé</option>
                  <option value="community">Community</option>
                </select>
              </div>
            </div>
          </section>

          {/* Flashcards */}
          <h2 className="flashcards-title">Flashcards {cards.length}</h2>

          {cards.map((card, index) => (
            <section className="card-box" key={index}>
              <div className="card-header">
                <h3>Kaart {index + 1}</h3>
                <button
                  type="button"
                  className="delete-link"
                  onClick={() => removeCard(index)}
                >
                  Wissen
                </button>
              </div>

              <div className="card-grid">
                <div className="form-row">
                  <label>Vraag</label>
                  <input
                    className="input"
                    placeholder="Typen..."
                    value={card.question}
                    onChange={(e) =>
                      updateCard(index, "question", e.target.value)
                    }
                  />
                </div>

                <div className="form-row">
                  <label>Antwoord</label>
                  <input
                    className="input"
                    placeholder="Typen..."
                    value={card.answer}
                    onChange={(e) =>
                      updateCard(index, "answer", e.target.value)
                    }
                  />
                </div>
              </div>
            </section>
          ))}

          <button type="button" className="add-card-btn" onClick={addCard}>
            + Kaart Toevoegen
          </button>

          <div className="bottom-actions">
            <button type="button" className="btn" onClick={handleCancel}>
              Annuleren
            </button>
            <button type="button" className="btn btn-primary" onClick={handleSave}>
              Set Opslaan
            </button>
          </div>
        </main>

        {/* RIGHT: visibility box (zoals mockup) */}
        <aside className="visibility-box">
          <div className="visibility-title">Zichtbaarheid</div>
          <div className="visibility-buttons">
            <button
              type="button"
              className={`visibility-btn ${
                visibility === "private" ? "active" : ""
              }`}
              onClick={() => setVisibility("private")}
            >
              Privé
            </button>
            <button
              type="button"
              className={`visibility-btn ${
                visibility === "community" ? "active" : ""
              }`}
              onClick={() => setVisibility("community")}
            >
              Community
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
