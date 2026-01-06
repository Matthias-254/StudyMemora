import React, { useEffect, useState } from "react";
import AdminSideNav from "../../components/AdminSideNav";
import "../../styles/pages/admin/AdminProfile.css";

export default function AdminProfile() {
  // profielgegevens
  const [admin, setAdmin] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  // wachtwoord wijzigen
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState(null);

  // profiel ophalen
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          setError("Niet ingelogd");
          return;
        }

        const res = await fetch("http://localhost:3000/api/admin/profile", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!res.ok) throw new Error();

        setAdmin(await res.json());
      } catch {
        setError("Fout bij laden van profiel");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  // wachtwoord wijzigen
  const changePassword = async () => {
    setMessage(null);

    if (newPassword !== confirmPassword) {
      setMessage("Nieuwe wachtwoorden komen niet overeen");
      return;
    }

    try {
      const token = localStorage.getItem("token");

      const res = await fetch("http://localhost:3000/api/change-password", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          currentPassword,
          newPassword,
          confirmPassword,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setMessage(data.message);
        return;
      }

      setMessage("Wachtwoord succesvol gewijzigd");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setShowPasswordForm(false);

    } catch {
      setMessage("Fout bij wijzigen van wachtwoord");
    }
  };

  return (
    <div className="dashboard-layout">
      {/* zijmenu */}
      <AdminSideNav />

      <main className="dashboard-main">
        {/* titel */}
        <header className="profile-header">
          <h1>Mijn profiel</h1>
          <p className="profile-subtitle">Beheer je persoonlijke gegevens</p>
        </header>

        {/* meldingen */}
        {loading && <p>Profiel laden...</p>}
        {error && <p className="error">{error}</p>}
        {message && <p className="info-message">{message}</p>}

        {/* profiel */}
        {admin && (
          <section className="profile-wrapper">
            <div className="profile-card">

              {/* bovenkant */}
              <div className="profile-top">
                <div className="profile-avatar" />
                <div>
                  <h2>{admin.name}</h2>
                  <span className="profile-role">{admin.role}</span>
                </div>
              </div>

              {/* gegevens */}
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

              {/* wachtwoord formulier */}
              {showPasswordForm && (
                <div className="password-form">
                  <input
                    type="password"
                    placeholder="Huidig wachtwoord"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                  />
                  <input
                    type="password"
                    placeholder="Nieuw wachtwoord"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                  />
                  <input
                    type="password"
                    placeholder="Nieuw wachtwoord bevestigen"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />
                  <button onClick={changePassword}>Opslaan</button>
                </div>
              )}

              {/* acties */}
              <div className="profile-actions">
                <button onClick={() => setShowPasswordForm(!showPasswordForm)}>
                  Wachtwoord wijzigen
                </button>

                <button
                  className="danger"
                  onClick={() => {
                    // uitloggen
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