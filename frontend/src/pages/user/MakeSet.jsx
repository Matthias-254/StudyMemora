import { useEffect, useMemo, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import "../../styles/pages/user/MakeSet.css";

const API_URL = "http://localhost:3000/api/flashcard-sets";
const SCHOOLS_URL = "http://localhost:3000/api/flashcard-sets/schools";

export default function MakeSet() {
  const navigate = useNavigate();
  const location = useLocation();

  /* =========================
     Basis set info
     ========================= */
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  /* =========================
     Privé / Community
     ========================= */
  const [isPrivate, setIsPrivate] = useState(true);

  /* =========================
     Deel van school
     ========================= */
  const [isSchoolSet, setIsSchoolSet] = useState(false);

  /* =========================
     School (1 veld)
     ========================= */
  const [schoolText, setSchoolText] = useState("");

  /* =========================
     Scholen ophalen
     ========================= */
  const [schools, setSchools] = useState([]);
  const [schoolsLoading, setSchoolsLoading] = useState(false);
  const [schoolsError, setSchoolsError] = useState("");

  /* =========================
     School extra info
     ========================= */
  const [year, setYear] = useState("");
  const [opleiding, setOpleiding] = useState("");
  const [subjectText, setSubjectText] = useState("");

  /* =========================
     Flashcards (AI of manueel)
     ========================= */
  const [cards, setCards] = useState(() => {
    return location.state?.flashcards?.length
      ? location.state.flashcards
      : [
          { question: "", answer: "" },
          { question: "", answer: "" },
        ];
  });

  /* =========================
     Helpers
     ========================= */
  const subjectFinal = useMemo(
    () => (isSchoolSet ? subjectText.trim() : ""),
    [subjectText, isSchoolSet]
  );

  const schoolName = useMemo(
    () => (isSchoolSet ? schoolText.trim() : ""),
    [schoolText, isSchoolSet]
  );

  /* =========================
     Scholen ophalen
     ========================= */
  useEffect(() => {
    fetchSchools();
  }, []);

  async function fetchSchools() {
    setSchoolsLoading(true);
    setSchoolsError("");

    try {
      const token = localStorage.getItem("token");
      const res = await fetch(SCHOOLS_URL, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) throw new Error("Kon scholen niet ophalen");
      const data = await res.json();
      setSchools(Array.isArray(data) ? data : []);
    } catch (e) {
      setSchoolsError(e.message);
    } finally {
      setSchoolsLoading(false);
    }
  }

  /* =========================
     Kaarten helpers
     ========================= */
  const updateCard = (i, field, value) => {
    setCards((prev) => {
      const copy = [...prev];
      copy[i] = { ...copy[i], [field]: value };
      return copy;
    });
  };

  const addCard = () =>
    setCards((prev) => [...prev, { question: "", answer: "" }]);

  const removeCard = (i) =>
    setCards((prev) => prev.filter((_, index) => index !== i));

  const toggleSchoolSet = () => {
    setIsSchoolSet((prev) => {
      const next = !prev;
      if (!next) {
        setSchoolText("");
        setYear("");
        setOpleiding("");
        setSubjectText("");
      }
      return next;
    });
  };

  /* =========================
     Opslaan
     ========================= */
  const handleSave = async () => {
    const cleanedCards = cards
      .map((c) => ({
        question: c.question.trim(),
        answer: c.answer.trim(),
      }))
      .filter((c) => c.question && c.answer);

    if (!title.trim()) return alert("Titel is verplicht");
    if (cleanedCards.length === 0)
      return alert("Minstens één kaart is verplicht");

    if (isSchoolSet) {
      if (!schoolName) return alert("School is verplicht");
      if (!subjectFinal) return alert("Vak is verplicht");
    }

    const token = localStorage.getItem("token");

    const payload = {
      title: title.trim(),
      description: description.trim(),
      visibility: isPrivate ? "private" : "community",
      school: schoolName,
      year: isSchoolSet ? year.trim() : "",
      opleiding: isSchoolSet ? opleiding.trim() : "",
      subject: subjectFinal,
      cards: cleanedCards,
    };

    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error();
      navigate("/user/my-sets");
    } catch {
      alert("Opslaan mislukt");
    }
  };

  /* =========================
     Render
     ========================= */
  return (
    <div className="makeset-page">
      <header className="makeset-topbar">
        <button className="back-link" onClick={() => navigate("/user/dashboard")}>
          ← Dashboard
        </button>
        <h1 className="topbar-title">Nieuwe Set Aanmaken</h1>
      </header>

      <div className="makeset-wrapper">
        {location.state?.flashcards && (
          <div className="ai-info">
            🤖 Deze flashcards zijn automatisch gegenereerd. Controleer ze voor je
            opslaat.
          </div>
        )}

        {/* === SET INFO === */}
        <section className="card">
          <h2>Set Informatie</h2>

          <div className="form-row">
            <label>Titel</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>

          <div className="form-row">
            <label>Beschrijving</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="form-row checkbox-row">
            <label className="checkbox-label">
              Privé
              <input
                type="checkbox"
                checked={isPrivate}
                onChange={() => setIsPrivate((p) => !p)}
              />
            </label>
          </div>

          <div className="form-row checkbox-row">
            <label className="checkbox-label">
              Deel van School
              <input
                type="checkbox"
                checked={isSchoolSet}
                onChange={toggleSchoolSet}
              />
            </label>
          </div>

          {isSchoolSet && (
            <>
              <div className="form-row">
                <label>School</label>
                <input
                  list="schools-list"
                  value={schoolText}
                  onChange={(e) => setSchoolText(e.target.value)}
                />
                <datalist id="schools-list">
                  {schools.map((s) => (
                    <option key={s.id} value={s.name} />
                  ))}
                </datalist>
                {schoolsError && (
                  <div className="error">{schoolsError}</div>
                )}
              </div>

              <div className="grid-2">
                <div className="form-row">
                  <label>Jaar</label>
                  <select value={year} onChange={(e) => setYear(e.target.value)}>
                    <option value="">Selecteer</option>
                    <option value="1">1</option>
                    <option value="2">2</option>
                    <option value="3">3</option>
                  </select>
                </div>

                <div className="form-row">
                  <label>Vak</label>
                  <input
                    value={subjectText}
                    onChange={(e) => setSubjectText(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-row">
                <label>Opleiding</label>
                <input
                  value={opleiding}
                  onChange={(e) => setOpleiding(e.target.value)}
                />
              </div>
            </>
          )}
        </section>

        {/* === FLASHCARDS === */}
        <h2 className="section-title">Flashcards: {cards.length}</h2>

        {cards.map((card, i) => (
          <section className="card" key={i}>
            <div className="card-header">
              <h3>Kaart {i + 1}</h3>
              <button className="delete" onClick={() => removeCard(i)}>
                Wissen
              </button>
            </div>

            <div className="two-col">
              <input
                placeholder="Vraag"
                value={card.question}
                onChange={(e) =>
                  updateCard(i, "question", e.target.value)
                }
              />
              <input
                placeholder="Antwoord"
                value={card.answer}
                onChange={(e) =>
                  updateCard(i, "answer", e.target.value)
                }
              />
            </div>
          </section>
        ))}

        <button className="add-btn" onClick={addCard}>
          + Kaart toevoegen
        </button>

        <div className="actions">
          <button onClick={() => navigate("/user/dashboard")}>Annuleren</button>
          <button className="primary" onClick={handleSave}>
            Set Opslaan
          </button>
        </div>
      </div>
    </div>
  );
}