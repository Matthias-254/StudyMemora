import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import UserSideNav from "../../components/UserSideNav";
import "../../styles/pages/user/UserDashboard.css";

const API_BASE = "http://localhost:3000";

export default function UserDashboard() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [stats, setStats] = useState({
    setsCreated: 0,
    likesReceived: 0,
  });
  const [favorites, setFavorites] = useState([]);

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
      .catch(err => console.error("User error:", err));
  }, [navigate]);

  // 📊 Stats ophalen
  useEffect(() => {
    const token = localStorage.getItem("token");

    fetch(`${API_BASE}/api/users/dashboard/stats`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(res => res.json())
      .then(data => setStats(data))
      .catch(err => console.error("Stats error:", err));
  }, []);

  // ⭐ Favoriete community sets
  useEffect(() => {
    const token = localStorage.getItem("token");

    fetch(`${API_BASE}/api/users/dashboard/favorites`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(res => res.json())
      .then(data => setFavorites(data))
      .catch(err => console.error("Favorites error:", err));
  }, []);

  const goToManual = () => {
    navigate("/user/makeset");
  };

  if (!user) return <p>Laden...</p>;

  return (
    <div className="dashboard-layout">
      <UserSideNav active="dashboard" username={user.name} />

      <main className="dashboard-main">
        <header className="dashboard-header">
          <h1>Welkom terug, {user.name}</h1>
        </header>

        <p className="info">Klaar om vandaag te studeren?</p>

        <section className="dashboard-section">
          <h2>Flashcards set maken</h2>

          <div className="dashboard-actions">
          <button
  className="btn ai-btn"
  onClick={() => navigate("/user/ai-generate")}
>
  📄 AI Generator upload PDF
</button>

            <button className="btn manual-btn" onClick={goToManual}>
              ✏️ Handmatig
            </button>
          </div>

          <div className="dashboard-stats">
            <div className="stat-card">
              <p className="stat-number">{stats.setsCreated}</p>
              <p className="stat-label">Sets gemaakt</p>
            </div>

            <div className="stat-card">
              <p className="stat-number">{stats.likesReceived}</p>
              <p className="stat-label">Likes ontvangen</p>
            </div>
          </div>
        </section>

        <section className="dashboard-section">
          <h2>Favoriete sets uit community</h2>

          {favorites.length === 0 ? (
            <p>Je hebt nog geen sets geliket.</p>
          ) : (
            <div className="recent-grid">
              {favorites.map(set => (
                <div
                  key={set.id}
                  className="recent-card"
                  onClick={() => navigate(`/sets/${set.id}`)}
                >
                  <span className="tag">{set.programme_name}</span>
                  <h3>{set.title}</h3>
                  <p>{set.description}</p>
                  <small>
                    {set.cards_count} kaarten • {set.owner_name}
                  </small>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
