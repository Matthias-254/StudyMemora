import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FiGlobe, FiLock, FiLayers, FiHeart, FiX, FiUser, FiBook, FiCalendar } from "react-icons/fi";
import UserSideNav from "../../components/UserSideNav";
import "../../styles/pages/user/MySets.css";

export default function MySets() {
  const navigate = useNavigate();

  const [sets, setSets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // 🆕 NIEUW: welk menu (⋮) is open
  const [openMenuId, setOpenMenuId] = useState(null);

  // Info modal states
  const [showInfoModal, setShowInfoModal] = useState(false);
  const [infoSet, setInfoSet] = useState(null);
  const [infoLoading, setInfoLoading] = useState(false);

  useEffect(() => {
    fetchMySets();
  }, []);

  async function fetchMySets() {
    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        "http://localhost:3000/api/flashcard-sets/my",
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (!response.ok) {
        throw new Error("Kon sets niet ophalen");
      }

      const data = await response.json();
      setSets(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  // 🆕 NIEUW: menu toggle na op 3 punje geklikt
  const toggleMenu = (id) => {
    setOpenMenuId((prev) => (prev === id ? null : id));
  };

  // 🆕 NIEUW: zichtbaarheid wisselen
  const toggleVisibility = async (setId) => {
    const token = localStorage.getItem("token");

    await fetch(
      `http://localhost:3000/api/flashcard-sets/${setId}/visibility`,
      {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    fetchMySets();
  };

  // 🆕 NIEUW: set verwijderen
  const deleteSet = async (setId) => {
    if (!window.confirm("Weet je zeker dat je deze set wil verwijderen?")) return;

    const token = localStorage.getItem("token");

    await fetch(
      `http://localhost:3000/api/flashcard-sets/${setId}`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    fetchMySets();
  };

  // Fetch set info voor modal
  async function fetchSetInfo(setId) {
    setInfoLoading(true);
    setShowInfoModal(true);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`http://localhost:3000/api/flashcard-sets/${setId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Kon info niet laden");
      const data = await res.json();
      setInfoSet(data.set);
    } catch (err) {
      console.error(err);
      setInfoSet(null);
    } finally {
      setInfoLoading(false);
    }
  }

  return (
    <div className="dashboard-layout">
      <UserSideNav active="my-sets" />

      <main className="dashboard-main">
        <header className="dashboard-header">
          <h1>Mijn Sets</h1>
          <p>Bekijk en beheer al je flashcard sets</p>
        </header>

        <section className="mysets-section">
          <div className="mysets-header">
            <h2>{sets.length} Sets</h2>
            <button
              className="btn manual-btn"
              onClick={() => navigate("/user/makeset")}
            >
              Nieuwe Set maken 
            </button>
          </div>

          {loading && <p>Laden...</p>}
          {error && <p className="error">{error}</p>}

          {!loading && !error && sets.length > 0 && (
            <p className="click-hint">Klik op een set voor meer info</p>
          )}

          <div className="mysets-grid">
            {sets.map((set) => (
              <div
                key={set.id}
                className="set-card clickable"
                onClick={() => fetchSetInfo(set.id)}
              >

                {/* 🆕 NIEUW: 3-puntjes menu */}
                <div className="set-actions" onClick={(e) => e.stopPropagation()}>
                  <button
                    className="menu-btn"
                    onClick={() => toggleMenu(set.id)}
                  >
                    ⋮
                  </button>

                  {openMenuId === set.id && (
                    <div className="menu-dropdown">
                      <button
                        onClick={() => {
                          setOpenMenuId(null);
                          navigate(`/user/sets/${set.id}/edit`);
                        }}
                      >
                        Bewerken
                      </button>

                      <button
                        onClick={async () => {
                          setOpenMenuId(null);
                          await toggleVisibility(set.id);
                        }}
                      >
                        {set.visibility === "community" ? "Privé maken" : "Delen"}
                      </button>

                      <button
                        className="danger"
                        onClick={async () => {
                          setOpenMenuId(null);
                          await deleteSet(set.id);
                        }}
                      >
                        Verwijderen
                      </button>
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className="set-card-header">
                  <span className={`visibility-tag ${set.visibility}`}>
                    {set.visibility === "community"
                      ? <><FiGlobe size={14} /> Community</>
                      : <><FiLock size={14} /> Privé</>}
                  </span>
                  {set.subject && (
                    <span className="subject-tag">{set.subject}</span>
                  )}
                </div>

                <h3>{set.title}</h3>
                <p>{set.description || "Geen beschrijving"}</p>

                <div className="set-card-footer">
                  <span className="cards-count"><FiLayers size={14} /> {set.cardsCount} kaarten</span>

                  <span className="likes">
                    <FiHeart size={14} /> {set.likes || 0}
                  </span>

                  <button
                    className="btn-study"
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(`/flashcardset/${set.id}`);
                    }}
                  >
                    Studeren →
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Info Modal */}
        {showInfoModal && (
          <div className="modal-overlay" onClick={() => setShowInfoModal(false)}>
            <div className="modal-content info-modal" onClick={(e) => e.stopPropagation()}>
              <button className="modal-close" onClick={() => setShowInfoModal(false)}>
                <FiX />
              </button>

              {infoLoading ? (
                <div className="info-loading">
                  <div className="spinner"></div>
                  <p>Laden...</p>
                </div>
              ) : infoSet ? (
                <>
                  <h2>{infoSet.title}</h2>
                  {infoSet.description && <p className="info-desc">{infoSet.description}</p>}

                  <div className="info-meta">
                    <div className="info-item">
                      <FiUser /> <span>{infoSet.ownerName || "Jij"}</span>
                    </div>
                    <div className="info-item">
                      <FiLayers /> <span>{infoSet.cardsCount} kaarten</span>
                    </div>
                    {infoSet.subject && (
                      <div className="info-item">
                        <FiBook /> <span>{infoSet.subject}</span>
                      </div>
                    )}
                    <div className="info-item">
                      <FiHeart /> <span>{infoSet.likeCount || 0} likes</span>
                    </div>
                    {infoSet.createdAt && (
                      <div className="info-item">
                        <FiCalendar />{" "}
                        <span>{new Date(infoSet.createdAt).toLocaleDateString("nl-BE")}</span>
                      </div>
                    )}
                  </div>

                  {(infoSet.schoolName || infoSet.programmeName || infoSet.studyYear) && (
                    <div className="info-tags">
                      {infoSet.schoolName && <span className="tag school">{infoSet.schoolName}</span>}
                      {infoSet.programmeName && (
                        <span className="tag programme">{infoSet.programmeName}</span>
                      )}
                      {infoSet.studyYear && <span className="tag year">Jaar {infoSet.studyYear}</span>}
                    </div>
                  )}

                  <button className="btn-study" onClick={() => navigate(`/flashcardset/${infoSet.id}`)}>
                    Start Studeren
                  </button>
                </>
              ) : (
                <p>Kon info niet laden.</p>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
