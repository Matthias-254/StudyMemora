import React, { useEffect, useState } from "react";
import AdminSideNav from "../../components/AdminSideNav";
import "../../styles/pages/admin/Users.css";

export default function Users() {
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [showWarningModal, setShowWarningModal] = useState(false);
  const [error, setError] = useState(null);

  // filters
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("Alle");


  // USERS OPHALEN UIT BACKEND
  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        setError("Niet ingelogd");
        return;
      }

      const response = await fetch("http://localhost:3000/api/users", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Kon gebruikers niet ophalen");
      }

      const data = await response.json();
      setUsers(data);
    } catch (err) {
      console.error(err);
      setError("Fout bij laden van gebruikers");
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  
  // BLOKKEREN / DEBLOKKEREN
  const toggleStatus = async (userId) => {
    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        `http://localhost:3000/api/users/${userId}/status`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Status wijzigen mislukt");
      }

      await fetchUsers(); // opnieuw laden
      setSelectedUser(null);
    } catch (err) {
      console.error(err);
      alert("Kon status niet wijzigen");
    }
  };


  // FILTER + ZOEKEN
  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      user.name.toLowerCase().includes(search.toLowerCase()) ||
      user.email.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "Alle" || user.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="dashboard-layout">
      <AdminSideNav />

      <main className="dashboard-main">
        {/* HEADER */}
        <header className="users-header">
          <h1>Gebruikersbeheer</h1>
        </header>

        {error && <p className="error">{error}</p>}

        {/* FILTERS */}
        <section className="users-filters">
          <input
            type="text"
            placeholder="Zoek op naam of e-mail..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option>Alle</option>
            <option>Actief</option>
            <option>Geblokkeerd</option>
          </select>
        </section>

        {/* USERS */}
        <section className="users-section">
          <h2>Gebruikers ({filteredUsers.length})</h2>

          <div className="users-list">
            {filteredUsers.map((user) => (
              <div key={user.id} className="user-card">
                <div className="user-avatar" />

                <div className="user-info">
                  <h3>{user.name}</h3>
                  <p>{user.email}</p>

                  <span className={`status ${user.status.toLowerCase()}`}>
                    {user.status}
                  </span>
                </div>

                <div
                  className="user-actions"
                  onClick={() => setSelectedUser(user)}
                >
                  ⋮
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ZIJPANEEL */}
        {selectedUser && (
          <aside className="user-profile">
            <h3>Gebruikersprofiel</h3>

            <p><strong>Naam:</strong> {selectedUser.name}</p>
            <p><strong>E-mail:</strong> {selectedUser.email}</p>
            <p><strong>Status:</strong> {selectedUser.status}</p>

            <div className="profile-actions">
              <button onClick={() => setShowWarningModal(true)}>
                Waarschuwen
              </button>

              <button
                onClick={() => toggleStatus(selectedUser.id)}
              >
                {selectedUser.status === "Actief"
                  ? "Blokkeren"
                  : "Deblokkeren"}
              </button>

              <button onClick={() => setSelectedUser(null)}>
                Sluiten
              </button>
            </div>
          </aside>
        )}

        {/* MODAL */}
        {showWarningModal && (
          <div className="modal-overlay">
            <div className="modal">
              <h3>Gebruiker waarschuwen</h3>

              <textarea placeholder="Reden voor waarschuwing..." />

              <div className="modal-actions">
                <button onClick={() => setShowWarningModal(false)}>
                  Annuleren
                </button>
                <button className="primary">Versturen</button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
