import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../../styles/pages/user/MakeSet.css";

const API_URL = "http://localhost:3000/api/flashcard-sets";
const SCHOOLS_URL = "http://localhost:3000/api/flashcard-sets/schools";

export default function MakeSet() {
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  // 🔘 Deel van school
  const [isSchoolSet, setIsSchoolSet] = useState(false);

  // 🔒 Privé checkbox (checked = private, unchecked = community)
  const [isPrivate, setIsPrivate] = useState(true);

  // School dropdown data
  const [schools, setSchools] = useState([]);
  const [schoolsLoading, setSchoolsLoading] = useState(false);
  const [schoolsError, setSchoolsError] = useState("");

  // School selectie (dropdown value = id)
  const [selectedSchoolId, setSelectedSchoolId] = useState("");

  // School info
  const [year, setYear] = useState("");
  const [opleiding, setOpleiding] = useState("");

  // ✅ Vak is nu een gewone input
  const [subjectText, setSubjectText] = useState("");

  const [cards, setCards] = useState([
    { question: "", answer: "" },
    { question: "", answer: "" },
  ]);

  // Alleen opslaan als schoolset aan staat
  const subjectFinal = useMemo(() => {
    if (!isSchoolSet) return "";
    return subjectText.trim();
  }, [subjectText, isSchoolSet]);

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

      if (!res.ok) {
        let msg = "Kon scholen niet ophalen";
        try {
          const j = await res.json();
          if (j?.message) msg = j.message;
        } catch {}
        throw new Error(msg);
      }

      const data = await res.json();
      setSchools(Array.isArray(data) ? data : []);
    } catch (e) {
      setSchoolsError(e.message || "Fout bij ophalen scholen");
    } finally {
      setSchoolsLoading(false);
    }
  }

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
        setSelectedSchoolId("");
        setYear("");
        setOpleiding("");
        setSubjectText("");
      }
      return next;
    });
  };

  const handleSave = async () => {
    const cleanedCards = cards
      .map((c) => ({
        question: c.question.trim(),
        answer: c.answer.trim(),
      }))
      .filter((c) => c.question || c.answer);

    if (!title.trim()) return alert("Titel is verplicht");
    if (cleanedCards.length === 0)
      return alert("Minstens één kaart is verplicht");

    if (isSchoolSet) {
      if (!selectedSchoolId) return alert("Selecteer een school");
      if (!subjectText.trim()) return alert("Vak is verplicht");
    }

    const token = localStorage.getItem("token");

    // 🔑 backend verwacht school als NAME string
    const selectedSchoolName =
      isSchoolSet && selectedSchoolId
        ? schools.find((s) => String(s.id) === String(selectedSchoolId))?.name || ""
        : "";

    const payload = {
      title: title.trim(),
      description: description.trim(),

      visibility: isPrivate ? "private" : "community",

      school: isSchoolSet ? selectedSchoolName : "",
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

  return (
    <div className="makeset-page">
      <header className="makeset-topbar">
        <button className="back-link" onClick={() => navigate("/user/dashboard")}>
          ← Dashboard
        </button>
        <h1 className="topbar-title">Nieuwe Set Aanmaken</h1>
      </header>

      <div className="makeset-wrapper">
        <section className="card">
          <h2>Set Informatie</h2>

          <div className="form-row">
            <label>Titel</label>
            <input
              placeholder="Bijv. Nederlandse grammatica"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="form-row">
            <label>Beschrijving</label>
            <textarea
              placeholder="Korte beschrijving van je set"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          {/* 🔒 Privé checkbox */}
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

          {/* 🎓 Deel van School */}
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

          {/* 🎓 School fields */}
          {isSchoolSet && (
            <>
              <div className="grid-2">
                <div className="form-row">
                  <label>School</label>
                  <select
                    value={selectedSchoolId}
                    onChange={(e) => setSelectedSchoolId(e.target.value)}
                    disabled={schoolsLoading}
                  >
                    <option value="">
                      {schoolsLoading ? "Scholen laden..." : "Selecteer school"}
                    </option>
                    {schools.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>

                  {schoolsError && (
                    <div style={{ color: "crimson", fontSize: 13 }}>
                      {schoolsError}
                    </div>
                  )}
                </div>

                <div className="form-row">
                  <label>Opleiding</label>
                  <input
                    placeholder="Bijv. Wetenschappen"
                    value={opleiding}
                    onChange={(e) => setOpleiding(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid-2">
                <div className="form-row">
                  <label>Jaar</label>
                  <select value={year} onChange={(e) => setYear(e.target.value)}>
                    <option value="">Selecteer jaar</option>
                    <option value="1">1</option>
                    <option value="2">2</option>
                    <option value="3">3</option>
                  </select>
                </div>

                <div className="form-row">
                  <label>Vak</label>
                  <input
                    placeholder="Bijv. Nederlands"
                    value={subjectText}
                    onChange={(e) => setSubjectText(e.target.value)}
                  />
                </div>
              </div>
            </>
          )}
        </section>

        <h2 className="section-title">Flashcards: {cards.length}</h2>

        {cards.map((card, i) => (
          <section className="card" key={i}>
            <div className="card-header">
              <h3>Kaart {i + 1}</h3>
              <button
                className="delete"
                type="button"
                onClick={() => removeCard(i)}
              >
                Wissen
              </button>
            </div>

            <div className="two-col">
              <div className="form-row">
                <label>Vraag</label>
                <input
                  placeholder="Typ hier de vraag"
                  value={card.question}
                  onChange={(e) => updateCard(i, "question", e.target.value)}
                />
              </div>

              <div className="form-row">
                <label>Antwoord</label>
                <input
                  placeholder="Typ hier het antwoord"
                  value={card.answer}
                  onChange={(e) => updateCard(i, "answer", e.target.value)}
                />
              </div>
            </div>
          </section>
        ))}

        <button className="add-btn" type="button" onClick={addCard}>
          + Kaart toevoegen
        </button>

        <div className="actions">
          <button type="button" onClick={() => navigate("/dashboard")}>
            Annuleren
          </button>
          <button className="primary" type="button" onClick={handleSave}>
            Set Opslaan
          </button>
        </div>
      </div>
    </div>
  );
}