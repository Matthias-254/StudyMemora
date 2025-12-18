import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function UserProfile() {
  const [user, setUser] = useState(null);
  const [showDelete, setShowDelete] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [deleteError, setDeleteError] = useState("");

  const navigate = useNavigate();

  // 🔹 Profiel ophalen
  useEffect(() => {
    const token = localStorage.getItem("token");

    fetch("/api/users/me", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then(res => {
        if (res.status === 401) {
          localStorage.removeItem("token");
          navigate("/login");
        }
        return res.json();
      })
      .then(data => setUser(data))
      .catch(() => navigate("/login"));
  }, [navigate]);

  // 🔹 Account effectief verwijderen
  const confirmDelete = async () => {
    setDeleteError("");
    const token = localStorage.getItem("token");

    const res = await fetch("/api/users/me", {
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
    <>
      {/* 🔹 Top navigatie */}
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <button onClick={() => navigate("/dashboard")}>Dashboard</button>
        <button onClick={() => navigate("/profile/edit")}>Bewerken</button>
      </div>

      <h1>Mijn profiel</h1>

      <p><strong>Naam:</strong> {user.name}</p>
      <p><strong>Email:</strong> {user.email}</p>

      <button
        onClick={() => {
          localStorage.removeItem("token");
          navigate("/login");
        }}
      >
        Uitloggen
      </button>

      <hr />

      {/* 🔻 Account verwijderen */}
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
            width: "300px",
          }}
        >
          <p><strong>Ben je zeker?</strong></p>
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
              style={{ background: "red", color: "white", marginRight: "0.5rem" }}
              onClick={confirmDelete}
              disabled={!deletePassword}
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
    </>
  );
}
