import React, { useEffect, useState } from "react";
import AdminSideNav from "../../components/AdminSideNav";
import "../../styles/pages/admin/AdminDashboard.css";

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [adminName, setAdminName] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");

    fetch("http://localhost:3000/api/admin/dashboard", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then(res => {
        if (res.status === 401) {
          localStorage.clear();
          window.location.href = "/login";
          return;
        }
        return res.json();
      })
      .then(data => {
        if (data) setStats(data);
        setAdminName(data.admin?.name || "Admin");
      })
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
          <h1>Welkom terug, {adminName}</h1>
          <p>Overzicht van het admin panel</p>
        </header>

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
