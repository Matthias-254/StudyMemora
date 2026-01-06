// 🆕 PAGINA: MySetUpdate.jsx
// Zelfde UX & logica als MakeSet.jsx,
// maar voor het BEWERKEN van een bestaande set.

import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import "../../styles/pages/user/MySetUpdate.css";

const API_BASE = "http://localhost:3000/api/flashcard-sets";
const SCHOOLS_URL = "http://localhost:3000/api/flashcard-sets/schools";

export default function MySetUpdate() {
  const navigate = useNavigate();
  const { id } = useParams();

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
     🆕 School (1 veld)
     ========================= */
  const [schoolText, setSchoolText] = useState("");

  /* =========================
     Scholen (voor suggesties)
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
     Flashcards
     ========================= */
  const [cards, setCards] = useState([]);

  /* =========================
     Vak alleen bij schoolset
     ========================= */
  const subjectFinal = useMemo(() => {
    return isSchoolSet ? subjectText.trim() : "";
  }, [subjectText, isSchoolSet]);

  /* =========================
     🆕 Schoolnaam naar backend
     ========================= */
  const schoolName = useMemo(() => {
    return isSchoolSet ? schoolText.trim() : "";
  }, [schoolText, isSchoolSet]);

  /* =========================
     Bestaande set ophalen
     ========================= */
  useEffect(() => {
    const token = localStorage.getItem("token");

    fetch(`${API_BASE}/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(res => res.json())
      .then(data => {
        const set = data.set;

        setTitle(set.title || "");
        setDescription(set.description || "");
        setIsPrivate(set.visibility === "private");

        // 🆕 school correct instellen
        const hasSchool = !!set.school;
        setIsSchoolSet(hasSchool);

        if (hasSchool) {
          setSchoolText(set.school || "");
          setYear(set.study_year || "");
          setOpleiding(set.programme_name || "");
          setSubjectText(set.subject || "");
        }

        setCards(
          data.cards.map(c => ({
            question: c.question || "",
            answer: c.answer || "",
          }))
        );
      });
  }, [id]);

  /* =========================
     Scholen ophalen
     ========================= */
  useEffect(() => {
    fetchSchools();
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
    setCards(prev => {
      const copy = [...prev];
      copy[i] = { ...copy[i], [field]: value };
      return copy;
    });
  };

  const addCard = () =>
    setCards(prev => [...prev, { question: "", answer: "" }]);

  const removeCard = (i) =>
    setCards(prev => prev.filter((_, idx) => idx !== i));

  const toggleSchoolSet = () => {
    setIsSchoolSet(prev => {
      const next = !prev;
      if (!next) {
        setSchoolText(""); // 🆕 reset school
        setYear("");
        setOpleiding("");
        setSubjectText("");
      }
      return next;
    });
  };

  /* =========================
     Opslaan (UPDATE)
     ========================= */
  const handleSave = async () => {
    const cleanedCards = cards
      .map(c => ({
        question: c.question.trim(),
        answer: c.answer.trim(),
      }))
      .filter(c => c.question || c.answer);

    if (!title.trim()) return alert("Titel is verplicht");
    if (cleanedCards.length === 0)
      return alert("Minstens één kaart is verplicht");

    if (isSchoolSet) {
      if (!schoolName) return alert("School is verplicht");
      if (!subjectText.trim()) return alert("Vak is verplicht");
    }

    const token = localStorage.getItem("token");

    const payload = {
      title: title.trim(),
      description: description.trim(),
      visibility: isPrivate ? "private" : "community",

      // 🆕 altijd STRING
      school: schoolName,
      year: isSchoolSet ? year.trim() : "",
      opleiding: isSchoolSet ? opleiding.trim() : "",
      subject: subjectFinal,

      cards: cleanedCards,
    };

    const res = await fetch(`${API_BASE}/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      alert("Opslaan mislukt");
      return;
    }

    navigate("/user/my-sets");
  };

  /* =========================
     Render
     ========================= */
  return (
    <div className="mysetupdate-page">
      <header className="mysetupdate-topbar">
        <button
          className="mysetupdate-back-link"
          onClick={() => navigate("/user/my-sets")}
        >
          ← Mijn sets
        </button>
        <h1 className="mysetupdate-title">Set bewerken</h1>
      </header>

      <div className="mysetupdate-wrapper">
        <section className="mysetupdate-card">
          <h2>Set Informatie</h2>

          <div className="mysetupdate-form-row">
            <label>Titel</label>
            <input value={title} onChange={e => setTitle(e.target.value)} />
          </div>

          <div className="mysetupdate-form-row">
            <label>Beschrijving</label>
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
            />
          </div>

          <div className="mysetupdate-checkbox-row">
            <label className="mysetupdate-checkbox-label">
              Privé
              <input
                type="checkbox"
                checked={isPrivate}
                onChange={() => setIsPrivate(p => !p)}
              />
            </label>
          </div>

          <div className="mysetupdate-checkbox-row">
            <label className="mysetupdate-checkbox-label">
              Deel van School
              <input
                type="checkbox"
                checked={isSchoolSet}
                onChange={toggleSchoolSet}
              />
            </label>
          </div>

          {/* 🆕 School (1 veld) */}
          {isSchoolSet && (
            <>
              <div className="mysetupdate-form-row">
                <label>School</label>
                <input
                  list="schools-list"
                  placeholder="Typ of kies je school"
                  value={schoolText}
                  onChange={e => setSchoolText(e.target.value)}
                />

                <datalist id="schools-list">
                  {schools.map(s => (
                    <option key={s.id} value={s.name} />
                  ))}
                </datalist>

                {schoolsError && (
                  <span className="mysetupdate-error">{schoolsError}</span>
                )}
              </div>

              <div className="mysetupdate-grid-2">
                <div className="mysetupdate-form-row">
                  <label>Jaar</label>
                  <select value={year} onChange={e => setYear(e.target.value)}>
                    <option value="">Selecteer jaar</option>
                    <option value="1">1</option>
                    <option value="2">2</option>
                    <option value="3">3</option>
                  </select>
                </div>

                <div className="mysetupdate-form-row">
                  <label>Vak</label>
                  <input
                    value={subjectText}
                    onChange={e => setSubjectText(e.target.value)}
                  />
                </div>
              </div>

              <div className="mysetupdate-form-row">
                <label>Opleiding</label>
                <input
                  value={opleiding}
                  onChange={e => setOpleiding(e.target.value)}
                />
              </div>
            </>
          )}
        </section>

        <h2 className="mysetupdate-section-title">
          Flashcards: {cards.length}
        </h2>

        {cards.map((card, i) => (
          <section className="mysetupdate-card" key={i}>
            <div className="mysetupdate-card-header">
              <h3>Kaart {i + 1}</h3>
              <button
                className="mysetupdate-delete"
                onClick={() => removeCard(i)}
              >
                Wissen
              </button>
            </div>

            <div className="mysetupdate-two-col">
              <div className="mysetupdate-form-row">
                <label>Vraag</label>
                <input
                  value={card.question}
                  onChange={e =>
                    updateCard(i, "question", e.target.value)
                  }
                />
              </div>

              <div className="mysetupdate-form-row">
                <label>Antwoord</label>
                <input
                  value={card.answer}
                  onChange={e =>
                    updateCard(i, "answer", e.target.value)
                  }
                />
              </div>
            </div>
          </section>
        ))}

        <button className="mysetupdate-add-btn" onClick={addCard}>
          + Kaart toevoegen
        </button>

        <div className="mysetupdate-actions">
          <button onClick={() => navigate("/user/my-sets")}>
            Annuleren
          </button>
          <button className="primary" onClick={handleSave}>
            Wijzigingen opslaan
          </button>
        </div>
      </div>
    </div>
  );
}
