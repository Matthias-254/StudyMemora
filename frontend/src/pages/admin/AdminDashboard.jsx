import React, { useEffect, useState } from "react";
import AdminSideNav from "../../components/AdminSideNav";
import "../../styles/pages/admin/AdminDashboard.css";

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    fetch("http://localhost:3000/api/admin/dashboard")
      .then(res => res.json())
      .then(data => setStats(data))
      .catch(err => console.error(err));
  }, []);

  if (!stats) {
    return <p>Dashboard laden...</p>;
  }

  return (
    <div className="dashboard-layout">
      <AdminSideNav />

      <main className="dashboard-main">
        <header className="dashboard-header">
          <h1>Welkom terug</h1>
          <p>Overzicht van het admin panel</p>
        </header>

        <section className="dashboard-section">
          <h2>Rapportering</h2>

          <div className="dashboard-stats">
            <div className="stat-card neutral">
              <p className="stat-number">{stats.reports.total}</p>
              <p className="stat-label">Meldingen</p>
            </div>
          </div>
        </section>

        <section className="dashboard-section">
          <h2>Gebruikersoverzicht</h2>

          <div className="dashboard-stats">
            <div className="stat-card success">
              <p className="stat-number">{stats.users.total}</p>
              <p className="stat-label">Totaal</p>
            </div>

            <div className="stat-card neutral">
              <p className="stat-number">{stats.users.admins}</p>
              <p className="stat-label">Admins</p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
