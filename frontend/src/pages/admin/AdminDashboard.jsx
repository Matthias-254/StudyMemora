import React from "react";
import AdminSideNav from "../../components/AdminSideNav";
import "../../styles/pages/admin/AdminDashboard.css";

export default function AdminDashboard() {
  return (
    <div className="dashboard-layout">
      <AdminSideNav />

      <main className="dashboard-main">
        <header className="dashboard-header">
          <h1>Welkom terug, Ibrahim</h1>
          <p>Overzicht van het admin panel</p>
        </header>

        <section className="dashboard-section">
          <h2>Rapportering</h2>
          <div className="dashboard-stats">
            <div className="stat-card neutral">
              <div className="stat-content">
                <p className="stat-number">1</p>
                <p className="stat-label">Meldingen</p>
                <span className="stat-sub">2 totaal</span>
              </div>
            </div>
          </div>
        </section>

        <section className="dashboard-section">
          <div className="dashboard-section-header">
            <h2>Gebruikersoverzicht</h2>
            <button className="link-button">
              Alle gebruikers →
            </button>
          </div>

          <div className="dashboard-stats">
            <div className="stat-card success">
              <div className="stat-content">
                <p className="stat-number">100</p>
                <p className="stat-label">Actief</p>
              </div>
            </div>

            <div className="stat-card danger">
              <div className="stat-content">
                <p className="stat-number">0</p>
                <p className="stat-label">Geblokkeerd</p>
              </div>
            </div>

            <div className="stat-card neutral">
              <div className="stat-content">
                <p className="stat-number">375</p>
                <p className="stat-label">Totaal</p>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
