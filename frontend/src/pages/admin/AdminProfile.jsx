import React, { useEffect, useState } from "react";
import AdminSideNav from "../../components/AdminSideNav";
import "../../styles/pages/admin/AdminProfile.css";

export default function AdminProfile() {
  const [admin, setAdmin] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          setError("Niet ingelogd");
          setLoading(false);
          return;
        }

        const response = await fetch(
          "http://localhost:3000/api/admin/profile",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!response.ok) {
          throw new Error("Kon profiel niet ophalen");
        }

        const data = await response.json();
        setAdmin(data);
      } catch (err) {
        console.error(err);
        setError("Fout bij laden van profiel");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  return (
    <div className="dashboard-layout">
      <AdminSideNav />

      <main className="dashboard-main">
        <header className="profile-header">
          <h1>Mijn profiel</h1>
          <p className="profile-subtitle">
            Beheer je persoonlijke gegevens
          </p>
        </header>

        {loading && <p>Profiel laden...</p>}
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
                <button disabled>Wachtwoord wijzigen</button>
                <button
                  className="danger"
                  onClick={() => {
                    localStorage.clear();
                    window.location.href = "/login";
                  }}
                >
                  Uitloggen
                </button>
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}