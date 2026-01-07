import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { 
  FiArrowLeft, 
  FiPlay, 
  FiHeart, 
  FiUser, 
  FiBook, 
  FiLayers,
  FiCalendar,
  FiEdit
} from "react-icons/fi";
import "../../styles/pages/general/FlashcardSetDetail.css";

export default function FlashcardSetDetail() {
  const { setId } = useParams();
  const navigate = useNavigate();

  const [setInfo, setSetInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);

  useEffect(() => {
    fetchSetDetails();
  }, [setId]);

  async function fetchSetDetails() {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(
        `http://localhost:3000/api/flashcard-sets/${setId}`,
        {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        }
      );

      if (!res.ok) throw new Error("Kon set niet laden");

      const data = await res.json();
      setSetInfo(data.set);
      setIsLiked(data.set.isLiked);
      setLikeCount(data.set.likeCount);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleLike() {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }

    try {
      const res = await fetch(
        `http://localhost:3000/api/community/sets/${setId}/like`,
        {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (res.ok) {
        setIsLiked(true);
        setLikeCount((prev) => prev + 1);
      }
    } catch (err) {
      console.error("Like failed:", err);
    }
  }

  function startStudy() {
    navigate(`/flashcardset/${setId}/study`);
  }

  function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString("nl-BE", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }

  if (loading) {
    return (
      <div className="set-detail-page">
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Set laden...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="set-detail-page">
        <div className="error-container">
          <button className="back-btn" onClick={() => navigate(-1)}>
            <FiArrowLeft /> Terug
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
    <div className="set-detail-page">
      <div className="set-detail-container">
        {/* Header */}
        <div className="set-detail-header">
          <button className="back-btn" onClick={() => navigate(-1)}>
            <FiArrowLeft /> Terug
          </button>
        </div>

        {/* Main Info Card */}
        <div className="set-info-card">
          <div className="set-title-section">
            <h1>{setInfo.title}</h1>
            {setInfo.isOwner && (
              <button 
                className="edit-btn"
                onClick={() => navigate(`/makeset?edit=${setId}`)}
              >
                <FiEdit /> Bewerken
              </button>
            )}
          </div>

          {setInfo.description && (
            <p className="set-description">{setInfo.description}</p>
          )}

          <div className="set-meta-grid">
            <div className="meta-item">
              <FiUser className="meta-icon" />
              <span>{setInfo.ownerName}</span>
            </div>
            <div className="meta-item">
              <FiLayers className="meta-icon" />
              <span>{setInfo.cardsCount} kaarten</span>
            </div>
            {setInfo.subject && (
              <div className="meta-item">
                <FiBook className="meta-icon" />
                <span>{setInfo.subject}</span>
              </div>
            )}
            <div className="meta-item">
              <FiCalendar className="meta-icon" />
              <span>{formatDate(setInfo.createdAt)}</span>
            </div>
          </div>

          {/* School/Opleiding Info */}
          {(setInfo.schoolName || setInfo.programmeName || setInfo.studyYear) && (
            <div className="set-school-info">
              {setInfo.schoolName && <span className="tag school">{setInfo.schoolName}</span>}
              {setInfo.programmeName && <span className="tag programme">{setInfo.programmeName}</span>}
              {setInfo.studyYear && <span className="tag year">Jaar {setInfo.studyYear}</span>}
            </div>
          )}

          {/* Actions */}
          <div className="set-actions">
            <button className="btn-primary" onClick={startStudy}>
              <FiPlay /> Start Studeren
            </button>

            {!setInfo.isOwner && (
              <button
                className={`btn-like ${isLiked ? "liked" : ""}`}
                onClick={handleLike}
                disabled={isLiked}
              >
                <FiHeart /> {likeCount} {likeCount === 1 ? "like" : "likes"}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

