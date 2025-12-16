import React, { useState } from "react";
import "../../styles/pages/general/Flashcard.css";
const [flipped, setFlipped] = useState(false);


export default function Flashcard() {
  const cards = [
    {
      id: 1,
      question: "Wat is het verschil tussen actief en passief?",
      answer:
        "In een actieve zin voert het onderwerp de handeling uit. In een passieve zin ondergaat het onderwerp de handeling.",
    },
    {
      id: 2,
      question: "Wat is een werkwoord?",
      answer:
        "Een werkwoord geeft een handeling, toestand of gebeuren weer in een zin.",
    },
  ];

  const [index, setIndex] = useState(0);
  const current = cards[index];

  return (
    <div className="flashcard-page">
      <div className="flashcard-top">
        <button className="back-btn">← Terug</button>
        <span>{index + 1} / {cards.length}</span>
      </div>

    <div className="flashcard-wrapper">
  <div
    className={`flashcard ${flipped ? "flipped" : ""}`}
    onClick={() => setFlipped(!flipped)}
  >
    <div className="flashcard-face front">
      <span className="label">Vraag</span>
      <h2>{current.question}</h2>
      <p className="hint">Klik om te draaien</p>
    </div>

    <div className="flashcard-face back">
      <span className="label">Antwoord</span>
      <p className="answer">{current.answer}</p>
      <p className="hint">Klik om terug te draaien</p>
    </div>
  </div>
</div>


      <div className="flashcard-nav">
        <button
          disabled={index === 0}
          onClick={() => setIndex(index - 1)}
        >
          Vorige
        </button>

        <button
          disabled={index === cards.length - 1}
          onClick={() => setIndex(index + 1)}
        >
          Volgende
        </button>
      </div>
    </div>
  );
}
