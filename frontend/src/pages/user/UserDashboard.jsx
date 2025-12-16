import React from "react";
import UserSideNav from "../../components/UserSideNav";
import "../../styles/pages/user/UserDashboard.css";

export default function UserDashboard() {
  return (
    <div className="dashboard-layout">
      {/* Sidebar */}
      <UserSideNav active="dashboard" username="Ibrahim" />

      {/* Main content */}
      <main className="dashboard-main">
        {/* Header */}
        <header className="dashboard-header">
          <h1>Welkom terug, Ibrahim</h1>
        </header>

        {/* Flashcards set maken */}
        <section className="dashboard-section">
          <h2>Flashcards set maken</h2>

          <div className="dashboard-actions">
            <button className="btn ai-btn">
              AI Generator upload PDF
            </button>

            <button className="btn manual-btn">
              + Handmatig
            </button>
          </div>

          {/* Stats */}
          <div className="dashboard-stats">
            <div className="stat-card">
              <div className="stat-icon"></div>
              <div>
                <p className="stat-number">12</p>
                <p className="stat-label">Sets gemaakt</p>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon"></div>
              <div>
                <p className="stat-number">47</p>
                <p className="stat-label">Likes ontvangen</p>
              </div>
            </div>
          </div>
        </section>

        {/* Recent gestudeerd (optioneel – mag later weg) */}
        <section className="dashboard-section">
          <div className="dashboard-section-header">
            <h2>Recent gestudeerd</h2>
            <button className="link-button">Bekijk alles →</button>
          </div>

          <div className="recent-grid">
            <div className="recent-card">
              <span className="tag">Nederlands</span>
              <h3>Nederlandse grammatica</h3>
              <p>Werkwoorden en zinsconstructies</p>
            </div>

            <div className="recent-card">
              <span className="tag">Biologie</span>
              <h3>Celstructuur</h3>
              <p>Mitose, meiose en organellen</p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
