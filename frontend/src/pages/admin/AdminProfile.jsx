import React, { useEffect, useState } from "react";
import AdminSideNav from "../../components/AdminSideNav";
import "../../styles/pages/admin/AdminProfile.css";

export default function AdminProfile() {
  const [admin, setAdmin] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const user = localStorage.getItem("user");

    if (!user) {
      setError("Niet ingelogd");
      return;
    }

    setAdmin(JSON.parse(user));
  }, []);

  return (
    <div className="dashboard-layout">
      <AdminSideNav />

      <main className="dashboard-main">
        {/* HEADER */}
        <header className="profile-header">
          <h1>Mijn profiel</h1>
          <p className="profile-subtitle">
            Beheer je persoonlijke gegevens
          </p>
        </header>

        {error && <p className="error">{error}</p>}

        {admin && (
          <section className="profile-wrapper">
            <div className="profile-card">
              <div className="profile-top">
                <div className="profile-avatar" />
                <div>
                  <h2>{admin.name}</h2>
                  <span className="profile-role">{admin.role}</span>
                </div>
              </div>

              <div className="profile-info">
                <div className="profile-row">
                  <span>Naam</span>
                  <strong>{admin.name}</strong>
                </div>

                <div className="profile-row">
                  <span>E-mail</span>
                  <strong>{admin.email}</strong>
                </div>

                <div className="profile-row">
                  <span>Rol</span>
                  <strong>{admin.role}</strong>
                </div>
              </div>

              <div className="profile-actions">
                <button>Wachtwoord wijzigen</button>
                <button className="danger">Uitloggen</button>
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}