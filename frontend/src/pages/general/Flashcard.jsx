import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import "../../styles/pages/general/Flashcard.css";

export default function Flashcard() {
  const { setId } = useParams();
  const navigate = useNavigate();

  const [setInfo, setSetInfo] = useState(null);
  const [cards, setCards] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchFlashcards();
    // eslint-disable-next-line
  }, [setId]);

  async function fetchFlashcards() {
    try {
      const token = localStorage.getItem("token");

      const res = await fetch(
        `http://localhost:3000/api/flashcard-sets/${setId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!res.ok) throw new Error("Kon flashcards niet laden");

      const data = await res.json();
      setSetInfo(data.set);
      setCards(data.cards);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const currentCard = cards[currentIndex];

  function nextCard() {
    if (currentIndex < cards.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setFlipped(false);
    }
  }

  function prevCard() {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
      setFlipped(false);
    }
  }

  if (loading) {
    return <div className="flashcard-page">Laden...</div>;
  }

  if (error) {
    return (
      <div className="flashcard-page">
        <button className="back-btn" onClick={() => navigate(-1)}>← Terug</button>
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div className="flashcard-page">
      <div className="flashcard-top">
        <button className="back-btn" onClick={() => navigate(-1)}>← Terug</button>
        <div className="progress">
          {currentIndex + 1} / {cards.length}
        </div>
      </div>

      <div className="flashcard-wrapper">
        <div
          className={`flashcard ${flipped ? "flipped" : ""}`}
          onClick={() => setFlipped(!flipped)}
        >
          <button
            className="report-btn"
            onClick={(e) => {
              e.stopPropagation();
              alert("Rapporteren (later koppelen)");
            }}
          >
            Rapporteren
          </button>

          <div className="flashcard-face front">
            <div className="label">Vraag</div>
            <h2>{currentCard?.question}</h2>
            <div className="hint">Klik om te draaien</div>
          </div>

          <div className="flashcard-face back">
            <div className="label">Antwoord</div>
            <div className="answer">{currentCard?.answer}</div>
            <div className="hint">Klik om te draaien</div>
          </div>
        </div>
      </div>

      <div className="flashcard-nav">
        <button onClick={prevCard} disabled={currentIndex === 0}>
          Vorige
        </button>
        <button
          onClick={nextCard}
          disabled={currentIndex === cards.length - 1}
        >
          Volgende
        </button>
      </div>
    </div>
  );
}