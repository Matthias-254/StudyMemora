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
      </main>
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
    </div>
  );
}
