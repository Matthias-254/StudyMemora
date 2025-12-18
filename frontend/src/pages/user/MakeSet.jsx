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

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const [school, setSchool] = useState("");
  const [year, setYear] = useState("");
  const [opleiding, setOpleiding] = useState("");

  const [subject, setSubject] = useState("Nederlands");
  const [otherSubject, setOtherSubject] = useState("");

  const [visibility, setVisibility] = useState("private");

  const [cards, setCards] = useState([
    { question: "", answer: "" },
    { question: "", answer: "" },
  ]);

  const subjectFinal = useMemo(() => {
    if (subject !== "Andere") return subject;
    return otherSubject.trim();
  }, [subject, otherSubject]);

  const updateCard = (i, field, value) => {
    setCards((prev) => {
      const copy = [...prev];
      copy[i] = { ...copy[i], [field]: value };
      return copy;
    });
  };

  const addCard = () => setCards((prev) => [...prev, { question: "", answer: "" }]);

  const removeCard = (i) => setCards((prev) => prev.filter((_, index) => index !== i));

  const handleSave = async () => {
    const cleanedCards = cards
      .map((c) => ({
        question: c.question.trim(),
        answer: c.answer.trim(),
      }))
      .filter((c) => c.question || c.answer);

    if (!title.trim()) return alert("Titel is verplicht");
    if (subject === "Andere" && !otherSubject.trim()) return alert("Vul een vak in");
    if (cleanedCards.length === 0) return alert("Minstens één kaart is verplicht");

    const token = localStorage.getItem("token");

    const payload = {
      title: title.trim(),
      description: description.trim(),
      subject: subjectFinal,
      visibility,
      school: school.trim(),
      year: year.trim(),
      opleiding: opleiding.trim(),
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

          <div className="grid-2">
            <div className="form-row">
              <label>Vak</label>
              <select value={subject} onChange={(e) => setSubject(e.target.value)}>
                {SUBJECTS.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>

              {subject === "Andere" && (
                <input
                  placeholder="Vul je vak in"
                  value={otherSubject}
                  onChange={(e) => setOtherSubject(e.target.value)}
                />
              )}
            </div>

            <div className="form-row">
              <label>Zichtbaarheid</label>
              <select value={visibility} onChange={(e) => setVisibility(e.target.value)}>
                <option value="private">Privé</option>
                <option value="community">Community</option>
              </select>
            </div>
          </div>

          <div className="grid-3">
            <div className="form-row">
              <label>School</label>
              <input
                placeholder="Bijv. Sint-Jan"
                value={school}
                onChange={(e) => setSchool(e.target.value)}
              />
            </div>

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
              <label>Opleiding</label>
              <input
                placeholder="Bijv. Wetenschappen"
                value={opleiding}
                onChange={(e) => setOpleiding(e.target.value)}
              />
            </div>
          </div>
        </section>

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
              <div className="form-row">
                <label>Vraag</label>
                <input placeholder="Typ hier de vraag"
                  value={card.question}
                  onChange={(e) => updateCard(i, "question", e.target.value)}
                />
              </div>

              <div className="form-row">
                <label>Antwoord</label>
                <input placeholder="Typ hier het antwoord"
                  value={card.answer}
                  onChange={(e) => updateCard(i, "answer", e.target.value)}
                />
              </div>
            </div>
          </section>
        ))}

        <button className="add-btn" onClick={addCard}>
          + Kaart toevoegen
        </button>

        <div className="actions">
          <button onClick={() => navigate("/dashboard")}>Annuleren</button>
          <button className="primary" onClick={handleSave}>
            Set Opslaan
          </button>
        </div>
      </div>
    </div>
  );
}