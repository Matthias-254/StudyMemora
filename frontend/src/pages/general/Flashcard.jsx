import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import "../../styles/pages/general/Flashcard.css";

export default function Flashcard() {
  const { setId } = useParams();
  const navigate = useNavigate();

  const [cards, setCards] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showReportForm, setShowReportForm] = useState(false);
  const [reportReason, setReportReason] = useState("");
  const [reportMessage, setReportMessage] = useState("");
  const [reportStatus, setReportStatus] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchFlashcards();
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
      setShowReportForm(false);
    }
  }

  function prevCard() {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
      setFlipped(false);
      setShowReportForm(false);
    }
  }

  async function submitReport() {
    if (!reportReason) {
      setReportStatus("Kies een reden.");
      return;
    }

    setIsSubmitting(true);
    setReportStatus(null);

    try {
      const token = localStorage.getItem("token");
      const message =
        reportReason +
        (reportMessage.trim() ? ` - ${reportMessage.trim()}` : "");

      const res = await fetch("http://localhost:3000/api/reports", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          setId: Number(setId),
          message,
        }),
      });

      if (!res.ok) throw new Error();

      setReportStatus("success");
      setTimeout(() => {
        setShowReportForm(false);
        setReportReason("");
        setReportMessage("");
        setReportStatus(null);
      }, 1500);
    } catch {
      setReportStatus("error");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (loading) {
    return <div className="loading-container">Flashcards laden...</div>;
  }

  if (error) {
    return (
      <div className="flashcard-page">
        <button className="back-btn" onClick={() => navigate(-1)}>
          ← Terug
        </button>
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div className="flashcard-page">
      <div className="flashcard-header">
        <button className="back-btn" onClick={() => navigate(-1)}>
          ← Terug
        </button>
        <div className="progress-indicator">
          Kaart {currentIndex + 1} van {cards.length}
        </div>
      </div>

      <div className="flashcard-main-content">
        <div className="flashcard-container-wrapper">
          <div
            className={`flashcard ${flipped ? "flipped" : ""}`}
            onClick={() => setFlipped(!flipped)}
          >
            {/* VOORKANT */}
            <div className="flashcard-face front">
              <button
                className="report-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowReportForm(true);
                }}
              >
                Rapporteren
              </button>

              <div className="card-label">Vraag</div>
              <div className="card-content">{currentCard?.question}</div>
              <div className="hint">Klik om te draaien</div>
            </div>

            {/* ACHTERKANT */}
            <div className="flashcard-face back">
              <button
                className="report-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowReportForm(true);
                }}
              >
                Rapporteren
              </button>

              <div className="card-label">Antwoord</div>
              <div className="card-content">{currentCard?.answer}</div>
              <div className="hint">Klik om te draaien</div>
            </div>
          </div>

          <div className="navigation-buttons">
            <button
              className="nav-btn prev"
              onClick={prevCard}
              disabled={currentIndex === 0}
            >
              ← Vorige
            </button>
            <span>{currentIndex + 1} / {cards.length}</span>
            <button
              className="nav-btn next"
              onClick={nextCard}
              disabled={currentIndex === cards.length - 1}
            >
              Volgende →
            </button>
          </div>
        </div>

        {showReportForm && (
          <>
            <div
              className="report-overlay"
              onClick={() => setShowReportForm(false)}
            />
            <div className="report-form-panel">
              <select
                value={reportReason}
                onChange={(e) => setReportReason(e.target.value)}
              >
                <option value="">Selecteer reden</option>
                <option value="Onjuiste inhoud">Onjuiste inhoud</option>
                <option value="Aanstootgevend">Aanstootgevend</option>
                <option value="Spam">Spam</option>
              </select>

              <textarea
                placeholder="Extra uitleg (optioneel)"
                value={reportMessage}
                onChange={(e) => setReportMessage(e.target.value)}
              />

              <button onClick={submitReport} disabled={isSubmitting}>
                Versturen
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}