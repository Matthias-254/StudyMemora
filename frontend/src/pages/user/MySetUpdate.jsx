// React hooks
import { useEffect, useMemo, useState } from "react";

// Navigatie + URL parameters
import { useNavigate, useParams } from "react-router-dom";

// CSS
import "../../styles/pages/user/MySetUpdate.css";

// API URLs
const API_BASE = "http://localhost:3000/api/flashcard-sets";
const SCHOOLS_URL = "http://localhost:3000/api/flashcard-sets/schools";

// Component om bestaande set te bewerken
export default function MySetUpdate() {

  // Navigatie functie
  const navigate = useNavigate();

  // Set ID uit URL
  const { id } = useParams();

  // Titel van set
  const [title, setTitle] = useState("");

  // Beschrijving van set
  const [description, setDescription] = useState("");

  // Privé of community
  const [isPrivate, setIsPrivate] = useState(true);

  // Is dit een school-set?
  const [isSchoolSet, setIsSchoolSet] = useState(false);

  // Schoolnaam (tekst)
  const [schoolText, setSchoolText] = useState("");

  // Lijst met scholen
  const [schools, setSchools] = useState([]);

  // Laden van scholen
  const [schoolsLoading, setSchoolsLoading] = useState(false);

  // Fout bij scholen ophalen
  const [schoolsError, setSchoolsError] = useState("");

  // Extra school info
  const [year, setYear] = useState("");
  const [opleiding, setOpleiding] = useState("");
  const [subjectText, setSubjectText] = useState("");

  // Flashcards van de set
  const [cards, setCards] = useState([]);

  // Vak alleen gebruiken bij school-set
  const subjectFinal = useMemo(
    () => (isSchoolSet ? subjectText.trim() : ""),
    [subjectText, isSchoolSet]
  );

  // Schoolnaam alleen bij school-set
  const schoolName = useMemo(
    () => (isSchoolSet ? schoolText.trim() : ""),
    [schoolText, isSchoolSet]
  );

  // Haalt bestaande set op bij laden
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

        // Controle of set aan school gekoppeld is
        const hasSchool = !!set.school;
        setIsSchoolSet(hasSchool);

        // School gegevens invullen
        if (hasSchool) {
          setSchoolText(set.school || "");
          setYear(set.study_year || "");
          setOpleiding(set.programme_name || "");
          setSubjectText(set.subject || "");
        }

        // Flashcards vullen
        setCards(
          data.cards.map(c => ({
            question: c.question || "",
            answer: c.answer || "",
          }))
        );
      });
  }, [id]);

  // Haalt scholen op bij laden
  useEffect(() => {
    fetchSchools();
  }, []);

  // Ophalen van scholen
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

  // Past vraag of antwoord aan
  const updateCard = (i, field, value) => {
    setCards(prev => {
      const copy = [...prev];
      copy[i] = { ...copy[i], [field]: value };
      return copy;
    });
  };

  // Voegt nieuwe kaart toe
  const addCard = () =>
    setCards(prev => [...prev, { question: "", answer: "" }]);

  // Verwijdert kaart
  const removeCard = (i) =>
    setCards(prev => prev.filter((_, idx) => idx !== i));

  // Zet school-set aan/uit
  const toggleSchoolSet = () => {
    setIsSchoolSet(prev => {
      const next = !prev;

      // Reset schoolvelden indien uit
      if (!next) {
        setSchoolText("");
        setYear("");
        setOpleiding("");
        setSubjectText("");
      }

      return next;
    });
  };

  // Opslaan van wijzigingen
  const handleSave = async () => {

    // Maakt kaarten proper
    const cleanedCards = cards
      .map(c => ({
        question: c.question.trim(),
        answer: c.answer.trim(),
      }))
      .filter(c => c.question || c.answer);

    // Validatie
    if (!title.trim()) return alert("Titel is verplicht");
    if (cleanedCards.length === 0)
      return alert("Minstens één kaart is verplicht");

    // Extra validatie bij school-set
    if (isSchoolSet) {
      if (!schoolName) return alert("School is verplicht");
      if (!subjectText.trim()) return alert("Vak is verplicht");
    }

    const token = localStorage.getItem("token");

    // Data voor backend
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

    // Update request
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

  // UI renderen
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
        {/* UI blijft hetzelfde als MakeSet */}
        {/* Alleen data wordt vooraf ingevuld */}
      </div>
    </div>
  );
}
