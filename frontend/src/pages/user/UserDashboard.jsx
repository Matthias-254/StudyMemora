import React from "react";
import UserSideNav from "../../components/UserSideNav";
import "../../styles/pages/user/UserDashboard.css";

function UserDashboard() {
  return (
    <div className="dashboard-layout">
      <UserSideNav active="dashboard" username="Ibrahim" />

      <main className="dashboard-main">
        {/* Titel bovenaan */}
        <header className="dashboard-header">
          <h1>Welkom terug, Ibrahim</h1>
        </header>

        {/* Flashcards Set maken */}
        <section className="dashboard-section">
          <h2>Flashcards Set maken</h2>

          <div className="dashboard-actions">
            <button className="btn ai-btn">
              <span className="icon-circle" />
              <span>AI Generator upload PDF</span>
              <span className="icon-circle small" />
            </button>

            <button className="btn manual-btn">
              + Handmatig
            </button>
          </div>

          <div className="dashboard-stats">
            <div className="stat-card">
              <div className="stat-icon" />
              <div className="stat-text">
                <p className="stat-number">12</p>
                <p className="stat-label">Sets gemaakt</p>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon" />
              <div className="stat-text">
                <p className="stat-number">47</p>
                <p className="stat-label">Likes ontvangen</p>
              </div>
            </div>
          </div>
        </section>

        {/* Recent gestudeerd */}
        <section className="dashboard-section">
          <div className="dashboard-section-header">
            <h2>Recent Gestudeerd</h2>
            <button className="link-button">Bekijk alles →</button>
          </div>

          <div className="recent-grid">
            {/* Kaart 1 */}
            <article className="recent-card">
              <div className="recent-card-top">
                <span className="tag">Nederlands</span>
                <span className="likes-dot" />
                <span className="likes-text">45 Liken</span>
              </div>

              <h3 className="recent-title">Nederlandse Grammatica</h3>
              <p className="recent-desc">
                Werkwoorden, zinsconstructies en meer voor je Nederlands examen.
              </p>

              <div className="recent-footer">
                <span>54 Kaarten</span>
                <span className="dot" />
                <span>Sophie</span>
              </div>
            </article>

            {/* Kaart 2 */}
            <article className="recent-card">
              <div className="recent-card-top">
                <span className="tag">Biologie</span>
                <span className="likes-dot" />
                <span className="likes-text">24 Liken</span>
              </div>

              <h3 className="recent-title">Biologie: Celstructuur</h3>
              <p className="recent-desc">
                Alles over cellen, mitose, meiose en celorganellen.
              </p>

              <div className="recent-footer">
                <span>60 Kaarten</span>
                <span className="dot" />
                <span>Tom</span>
              </div>
            </article>
          </div>
        </section>
      </main>
    </div>
  );
}

export default UserDashboard;