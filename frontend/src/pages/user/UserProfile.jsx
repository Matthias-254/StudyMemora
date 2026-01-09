import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import UserSideNav from "../../components/UserSideNav";
import "../../styles/pages/user/UserProfile.css";

const API_BASE = "http://localhost:3000";

export default function UserProfile() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [showDelete, setShowDelete] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [deleteError, setDeleteError] = useState("");

  /* =========================
     👤 User ophalen
     ========================= */
  useEffect(() => {
    const token = localStorage.getItem("token");

    fetch(`${API_BASE}/api/users/me`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(res => {
        if (res.status === 401) {
          localStorage.removeItem("token");
          navigate("/login");
          return null;
        }
        return res.json();
      })
      .then(data => {
        if (data) setUser(data);
      })
      .catch(err => console.error("User fetch error:", err));
  }, [navigate]);

  /* =========================
     ❌ Account verwijderen
     ========================= */
  const confirmDelete = async () => {
    const token = localStorage.getItem("token");
    setDeleteError("");

    const res = await fetch(`${API_BASE}/api/users/me`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ password: deletePassword }),
    });

    if (res.ok) {
      localStorage.removeItem("token");
      navigate("/login");
    } else {
      setDeleteError("Wachtwoord incorrect");
    }
  };

  /* =========================
     📅 Datum formatteren
     ========================= */
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("nl-BE", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  if (!user) return <p>Laden...</p>;

  return (
    <div className="dashboard-layout">
      {/* Sidebar */}
      <UserSideNav active="profile" username={user.name} />

      {/* Main */}
      <main className="dashboard-main">

        <header className="dashboard-header">
  <h1>Mijn profiel</h1>
</header>

<div className="profile-layout">
        {/* Profiel info */}
        <section className="dashboard-section profile-card">
          <p><strong>Naam:</strong> {user.name}</p>
          <p><strong>Email:</strong> {user.email}</p>

          <p>
            <strong>School:</strong>{" "}
            {user.school_name || "—"}
          </p>

          <p>
            <strong>Opleiding:</strong>{" "}
            {user.study_program || "—"}
          </p>

          <p>
            <strong>Lid sinds:</strong>{" "}
            {user.created_at ? formatDate(user.created_at) : "—"}
          </p>
        </section>

        <div className="profile-actions">
  <button onClick={() => navigate("/user/profile/edit")}>
    Bewerken
  </button>
</div>


        {/* Account verwijderen */}
        <section className="dashboard-section profile-danger">
          <button onClick={() => setShowDelete(!showDelete)}>
            Account verwijderen
          </button>

          {showDelete && (
            <div className="delete-box">
              <p><strong>Bevestiging vereist</strong></p>
              <p>Geef je wachtwoord in om je account te verwijderen.</p>

              <input
                type="password"
                placeholder="Wachtwoord"
                value={deletePassword}
                onChange={e => setDeletePassword(e.target.value)}
              />

              {deleteError && (
                <p style={{ color: "red", marginTop: "8px" }}>
                  {deleteError}
                </p>
              )}

              <div className="delete-actions">
                <button
                  className="confirm"
                  disabled={!deletePassword}
                  onClick={confirmDelete}
                >
                  Verwijderen
                </button>

                <button
                  className="cancel"
                  onClick={() => {
                    setShowDelete(false);
                    setDeletePassword("");
                    setDeleteError("");
                  }}
                >
                  Annuleren
                </button>
              </div>
            </div>
          )}
        </section>
        </div>
      </main>
    </div>
  );
}
