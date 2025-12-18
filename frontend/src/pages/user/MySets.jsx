import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import UserSideNav from "../../components/UserSideNav";
import "../../styles/pages/user/MySets.css";

export default function MySets() {
  const navigate = useNavigate();
  const [sets, setSets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchMySets();
  }, []);

  async function fetchMySets() {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch("http://localhost:3000/api/flashcard-sets/my", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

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
            <button className="btn manual-btn" onClick={() => navigate("/user/makeset")}>
              + Nieuwe Set
            </button>
          </div>

          {loading && <p className="mysets-loading">Laden...</p>}
          {error && <p className="mysets-error">{error}</p>}

          {!loading && !error && sets.length === 0 && (
            <div className="mysets-empty">
              <p>Je hebt nog geen flashcard sets.</p>
              <button className="btn ai-btn" onClick={() => navigate("/user/makeset")}>
                Maak je eerste set
              </button>
            </div>
          )}

          <div className="mysets-grid">
            {sets.map((set) => (
              <div key={set.id} className="set-card">
                <div className="set-card-header">
                  <span className={`visibility-tag ${set.visibility}`}>
                    {set.visibility === "community" ? "🌍 Community" : "🔒 Privé"}
                  </span>
                  {set.subject && <span className="subject-tag">{set.subject}</span>}
                </div>
                <h3>{set.title}</h3>
                <p className="set-description">{set.description || "Geen beschrijving"}</p>
                <div className="set-card-footer">
                  <span className="cards-count">📚 {set.cardsCount} kaarten</span>
                  <button className="btn-study" onClick={() => navigate(`/flashcardset/${set.id}`)}>
                    Studeren →
                  </button>

                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}