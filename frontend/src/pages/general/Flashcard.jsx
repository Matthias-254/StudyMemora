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

  // Rapporteren state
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
      if (!token) {
        setReportStatus("Je moet ingelogd zijn.");
        setIsSubmitting(false);
        return;
      }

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

      if (!res.ok) {
        throw new Error("Rapporteren mislukt.");
      }

      setReportStatus("success");
      setTimeout(() => {
        setShowReportForm(false);
        setReportReason("");
        setReportMessage("");
        setReportStatus(null);
      }, 1500);
    } catch (err) {
      setReportStatus("error");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="flashcard-page">
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Flashcards laden...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flashcard-page">
        <div className="error-container">
          <button className="back-btn" onClick={() => navigate(-1)}>
            ← Terug
          </button>
          <div className="error-message">
            <h3>Er is een fout opgetreden</h3>
            <p>{error}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flashcard-page">
      {/* Header */}
      <div className="flashcard-header">
        <button className="back-btn" onClick={() => navigate(-1)}>
          ← Terug
        </button>
        <div className="progress-indicator">
          Kaart {currentIndex + 1} van {cards.length}
        </div>
      </div>

      {/* Main Content - EENVOUDIGE CENTRALE LAYOUT */}
      <div className="flashcard-main-content">
        {/* Flashcard Container - Perfect gecentreerd */}
        <div className="flashcard-container-wrapper">
          <div
            className={`flashcard ${flipped ? "flipped" : ""}`}
            onClick={() => setFlipped(!flipped)}
          >
            {/* Rapporteer knop */}
            <button
              className="report-btn"
              onClick={(e) => {
                e.stopPropagation();
                setShowReportForm(!showReportForm);
              }}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M12 8v4m0 4h.01M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z" />
              </svg>
              Rapporteren
            </button>

            {/* Flashcard voorkant */}
            <div className="flashcard-face front">
              <div className="card-label">Vraag</div>
              <div className="card-content">{currentCard?.question}</div>
              <div className="hint">Klik om te draaien</div>
            </div>

            {/* Flashcard achterkant */}
            <div className="flashcard-face back">
              <div className="card-label">Antwoord</div>
              <div className="card-content">{currentCard?.answer}</div>
              <div className="hint">Klik om te draaien</div>
            </div>
          </div>

          {/* Navigatie knoppen */}
          <div className="navigation-buttons">
            <button
              className="nav-btn prev"
              onClick={prevCard}
              disabled={currentIndex === 0}
            >
              ← Vorige
            </button>
            <div className="card-counter">
              {currentIndex + 1} / {cards.length}
            </div>
            <button
              className="nav-btn next"
              onClick={nextCard}
              disabled={currentIndex === cards.length - 1}
            >
              Volgende →
            </button>
          </div>
        </div>

        {/* Rapporteer Formulier - Verschijnt als overlay/panel */}
        {showReportForm && (
          <>
            <div className="report-overlay" onClick={() => setShowReportForm(false)} />
            <div className="report-form-panel">
              <div className="report-form-header">
                <h3>Rapporteer deze set</h3>
                <button 
                  className="close-btn"
                  onClick={() => setShowReportForm(false)}
                >
                  ✕
                </button>
              </div>

              <div className="form-group">
                <label>Reden voor rapport</label>
                <select
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  className={reportStatus === "Kies een reden." ? "has-error" : ""}
                >
                  <option value="">Selecteer een reden</option>
                  <option value="Onjuiste inhoud">Onjuiste inhoud</option>
                  <option value="Aanstootgevend">Aanstootgevend</option>
                  <option value="Spam">Spam</option>
                  <option value="Anders">Anders</option>
                </select>
              </div>

              <div className="form-group">
                <label>Extra uitleg (optioneel)</label>
                <textarea
                  placeholder="Voeg extra details toe..."
                  value={reportMessage}
                  onChange={(e) => setReportMessage(e.target.value)}
                  rows="4"
                />
              </div>

              {reportStatus && (
                <div className={`status-message ${reportStatus}`}>
                  {reportStatus === "success" 
                    ? "✅ Rapport succesvol verzonden!" 
                    : reportStatus === "error"
                    ? "❌ Rapporteren mislukt"
                    : reportStatus
                  }
                </div>
              )}

              <div className="form-actions">
                <button
                  className="btn-cancel"
                  onClick={() => {
                    setShowReportForm(false);
                    setReportReason("");
                    setReportMessage("");
                    setReportStatus(null);
                  }}
                  disabled={isSubmitting}
                >
                  Annuleren
                </button>
                <button
                  className="btn-submit"
                  onClick={submitReport}
                  disabled={isSubmitting || !reportReason}
                >
                  {isSubmitting ? "Versturen..." : "Versturen"}
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}