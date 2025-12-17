import React, { useEffect, useState } from "react";
import AdminSideNav from "../../components/AdminSideNav";
import "../../styles/pages/admin/Users.css";

export default function Users() {
  // state
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [showWarningModal, setShowWarningModal] = useState(false);

  // fake users (later backend)
  useEffect(() => {
    setUsers([
      {
        id: 1,
        name: "Jan Kevin",
        email: "jan.kevin@ehb.be",
        status: "Actief",
        warnings: 1,
      },
      {
        id: 2,
        name: "Student",
        email: "student@studymemora.be",
        status: "Geblokkeerd",
        warnings: 0,
      },
    ]);
  }, []);

  return (
    <div className="dashboard-layout">
      {/* sidebar */}
      <AdminSideNav />

      <main className="dashboard-main">
        {/* header */}
        <header className="users-header">
          <h1>Welkom terug Ibrahim</h1>
        </header>

        {/* filters */}
        <section className="users-filters">
          <input type="text" placeholder="Zoek op naam of e-mail..." />
          <select>
            <option>Alle</option>
            <option>Actief</option>
            <option>Geblokkeerd</option>
          </select>
        </section>

        {/* users lijst */}
        <section className="users-section">
          <h2>Gebruikers ({users.length})</h2>

          <div className="users-list">
            {users.map((user) => (
              <div key={user.id} className="user-card">
                <div className="user-avatar" />

                <div className="user-info">
                  <h3>{user.name}</h3>
                  <p>{user.email}</p>

                  <span className={`status ${user.status.toLowerCase()}`}>
                    {user.status}
                  </span>

                  {user.warnings > 0 && (
                    <span className="warning-badge">
                      {user.warnings} waarschuwing
                    </span>
                  )}
                </div>

                {/* acties */}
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

        {/* gebruikersprofiel */}
        {selectedUser && (
          <aside className="user-profile">
            <h3>Gebruikersprofiel</h3>

            <p><strong>Naam:</strong> {selectedUser.name}</p>
            <p><strong>E-mail:</strong> {selectedUser.email}</p>
            <p><strong>Status:</strong> {selectedUser.status}</p>
            <p><strong>Waarschuwingen:</strong> {selectedUser.warnings}</p>

            <div className="profile-actions">
              <button onClick={() => setShowWarningModal(true)}>
                Waarschuwen
              </button>

              <button>
                {selectedUser.status === "Actief"
                  ? "Blokkeren"
                  : "Deblokkeren"}
              </button>

              <button className="danger">Verwijderen</button>

              <button onClick={() => setSelectedUser(null)}>
                Sluiten
              </button>
            </div>
          </aside>
        )}

        {/* waarschuwing modal */}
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
