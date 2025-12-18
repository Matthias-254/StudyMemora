import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import UserSideNav from "../../components/UserSideNav";
import "../../styles/pages/user/UserProfile.css"; // optioneel

const API_BASE = "http://localhost:3000";

export default function UserProfile() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [showDelete, setShowDelete] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [deleteError, setDeleteError] = useState("");

  // 👤 User ophalen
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

  // ❌ Account verwijderen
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

  if (!user) return <p>Laden...</p>;

  return (
    <div className="dashboard-layout">
      {/* Sidebar */}
      <UserSideNav active="profile" username={user.name} />

      {/* Main */}
      <main className="dashboard-main">
        <header className="dashboard-header">
          <h1>Mijn profiel</h1>
          <button onClick={() => navigate("/user/profile/edit")}>
            Bewerken
          </button>
        </header>

        <section className="dashboard-section">
          <p><strong>Naam:</strong> {user.name}</p>
          <p><strong>Email:</strong> {user.email}</p>
        </section>

        <section className="dashboard-section">
          <button
            style={{ background: "red", color: "white" }}
            onClick={() => setShowDelete(!showDelete)}
          >
            Account verwijderen
          </button>

          {showDelete && (
            <div
              style={{
                marginTop: "1rem",
                padding: "1rem",
                background: "#eee",
                borderRadius: "8px",
                maxWidth: "300px",
              }}
            >
              <p><strong>Bevestiging vereist</strong></p>
              <p>Geef je wachtwoord in om te bevestigen</p>

              <input
                type="password"
                placeholder="Wachtwoord"
                value={deletePassword}
                onChange={e => setDeletePassword(e.target.value)}
              />

              {deleteError && (
                <p style={{ color: "red" }}>{deleteError}</p>
              )}

              <div style={{ marginTop: "1rem" }}>
                <button
                  style={{
                    background: "red",
                    color: "white",
                    marginRight: "0.5rem",
                  }}
                  disabled={!deletePassword}
                  onClick={confirmDelete}
                >
                  Verwijderen
                </button>

                <button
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
      </main>
    </div>
  );
}
