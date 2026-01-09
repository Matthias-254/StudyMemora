import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiFileText, FiEdit2, FiHeart } from "react-icons/fi";
import UserSideNav from "../../components/UserSideNav";
import "../../styles/pages/user/UserDashboard.css";

const API_BASE = "http://localhost:3000";

export default function UserDashboard() {
  const navigate = useNavigate();

  // Ingelogde gebruiker (van backend)
  const [user, setUser] = useState(null);

  // Statistieken voor UI (dashboard cijfers)
  const [stats, setStats] = useState({
    setsCreated: 0,
    likesReceived: 0,
  });

  // Favoriete community-sets
  const [favorites, setFavorites] = useState([]);

  // Voorkomt dat gebruiker spam-klikt op de like knop
  // → Beveiliging tegen race conditions + flood requests
  const [likingIds, setLikingIds] = useState(new Set());

  /**
   * Fetch user statistics vanuit backend
   * Aparte functie zodat deze opnieuw kan worden aangeroepen na toggleLike()
   */
  async function fetchStats() {
    const token = localStorage.getItem("token");

    const res = await fetch(`${API_BASE}/api/users/dashboard/stats`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    const data = await res.json();
    setStats(data);
  }

  /**
   * User informatie ophalen bij eerste render
   * Gebaseerd op JWT token in localStorage
   */
  useEffect(() => {
    const token = localStorage.getItem("token");

    fetch(`${API_BASE}/api/users/me`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        // Wanneer token ongeldig of verlopen is → force redirect naar login
        if (res.status === 401) {
          localStorage.removeItem("token");
          navigate("/login");
          return null;
        }
        return res.json();
      })
      .then((data) => {
        if (data) setUser(data);
      })
      .catch((err) => console.error("User error:", err));
  }, [navigate]);

  /**
   * Stats ophalen bij mount
   * (Los van user zodat dashboard niet volledig blokkeert)
   */
  useEffect(() => {
    fetchStats().catch((err) => console.error("Stats error:", err));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /**
   * Favoriete community sets ophalen
   * Dit vult het onderste gedeelte van dashboard
   */
  useEffect(() => {
    const token = localStorage.getItem("token");

    fetch(`${API_BASE}/api/users/dashboard/favorites`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) =>
        // Normalisatie van backend respons:
        setFavorites(
          (Array.isArray(data) ? data : []).map((s) => ({
            ...s,
            is_liked: s.is_liked ?? 1,            // fallback zodat UI consistent is
            like_count: s.like_count ?? 0,        // fallback ook belangrijk
          }))
        )
      )
      .catch((err) => console.error("Favorites error:", err));
  }, []);

  // Navigatie helper (vermindert inline code)
  const goToManual = () => navigate("/user/makeset");

  /**
   * Dynamische berekening van tekst
   * → useMemo voorkomt onnodige re-renders
   */
  const favCountLabel = useMemo(() => {
    if (!favorites?.length) return "";
    return favorites.length === 1 ? "1 favoriet" : `${favorites.length} favorieten`;
  }, [favorites]);

  /**
   * Toggle like/unlike functionaliteit
   * bevat 4 belangrijke UX/State patterns:
   *  1. Optimistic UI → voelt instant aan
   *  2. Rollback bij error → consistentie bewaren
   *  3. Busy lock via likingIds → race prevention
   *  4. Stats refresh → dashboard cijfers actueel
   */
  async function toggleLike(setId) {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }

    // voorkom dubbele requests (bij snel clicken)
    if (likingIds.has(setId)) return;

    const currentIndex = favorites.findIndex((s) => s.id === setId);
    const current = favorites[currentIndex];
    if (!current) return;

    const wasLiked = !!current.is_liked;

    // UX prompt → bevestiging bij unlike
    if (wasLiked) {
      const ok = window.confirm("Weet je zeker dat je deze set uit je favorieten wilt verwijderen?");
      if (!ok) return;
    }

    // Markeer deze ID als 'busy'
    setLikingIds((prev) => new Set(prev).add(setId));

    // Optimistic UI updates
    if (wasLiked) {
      setFavorites((prev) => prev.filter((s) => s.id !== setId));
    } else {
      setFavorites((prev) =>
        prev.map((s) =>
          s.id !== setId
            ? s
            : {
                ...s,
                is_liked: 1,
                like_count: (s.like_count || 0) + 1,
              }
        )
      );
    }

    try {
      // Backend actie (POST = like, DELETE = unlike)
      const res = await fetch(`${API_BASE}/api/community/sets/${setId}/like`, {
        method: wasLiked ? "DELETE" : "POST",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) throw new Error("Like actie mislukt");

      // stats updaten zonder volledige refresh
      await fetchStats();
    } catch (e) {
      // Error → rollback UI naar originele staat
      if (wasLiked) {
        setFavorites((prev) => {
          const next = [...prev];
          next.splice(currentIndex, 0, { ...current, is_liked: 1 });
          return next;
        });
      } else {
        setFavorites((prev) =>
          prev.map((s) =>
            s.id !== setId
              ? s
              : {
                  ...s,
                  is_liked: 0,
                  like_count: Math.max(0, (s.like_count || 0) - 1),
                }
          )
        );
      }
    } finally {
      // Unlock busy state
      setLikingIds((prev) => {
        const next = new Set(prev);
        next.delete(setId);
        return next;
      });
    }
  }

  // Tijdens load user nog onbekend
  if (!user) return <p className="dashboard-loading">Laden...</p>;

  return (
    <div className="dashboard-layout">
      <UserSideNav active="dashboard" username={user.name} />

      <main className="dashboard-main">
        <header className="dashboard-header">
          <h1>Welkom terug, {user.name}</h1>
          <p className="info">Klaar om vandaag te studeren?</p>
        </header>

        <section className="dashboard-section">
          <div className="section-inner">
            <h2>Flashcards set maken</h2>

            {/* Twee manieren om een set te maken: PDF AI of handmatig */}
            <div className="dashboard-actions">
              <button className="btn ai-btn" onClick={() => navigate("/user/ai-generate")}>
                <FiFileText size={18} /> AI Generator upload PDF
              </button>

              <button className="btn manual-btn" onClick={goToManual}>
                <FiEdit2 size={18} /> Handmatig aanmaken
              </button>
            </div>

            {/* Dashboard cijfers */}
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
          </div>
        </section>

        <section className="dashboard-section">
          <div className="section-inner">
            <div className="section-head">
              <h2>Favoriete sets uit community</h2>
              {favCountLabel && <span className="section-sub">{favCountLabel}</span>}
            </div>

            {/* Lege staat → UX feedback */}
            {favorites.length === 0 ? (
              <div className="empty-state">
                <p className="empty-title">Nog geen favorieten</p>
                <p className="empty-text">Like sets in de community om ze hier terug te vinden.</p>
                <button className="btn manual-btn" onClick={() => navigate("/community")}>
                  Naar community
                </button>
              </div>
            ) : (
              <div className="favorites-grid">
                {favorites.map((set) => (
                  <button
                    key={set.id}
                    type="button"
                    className="fav-card"
                    onClick={() => navigate(`/flashcardset/${set.id}`)}
                  >
                    {/* Like knop (bovenaan rechts) */}
                    <button
                      type="button"
                      className={`like-btn ${set.is_liked ? "liked" : ""}`}
                      onClick={(e) => {
                        e.stopPropagation(); // voorkomt navigatie click
                        toggleLike(set.id);
                      }}
                      disabled={likingIds.has(set.id)}
                      title={set.is_liked ? "Unlike" : "Like"}
                    >
                      <FiHeart
                        size={18}
                        className="heart-icon"
                        fill={set.is_liked ? "currentColor" : "none"}
                      />
                    </button>

                    <div className="fav-top">
                      <span className="fav-tag">{set.programme_name}</span>
                    </div>

                    <h3 className="fav-title">{set.title}</h3>

                    <p className="fav-desc">
                      {set.description?.trim() ? set.description : "Geen beschrijving."}
                    </p>

                    <div className="fav-footer">
                      <div className="fav-meta">
                        <span>{set.cards_count} kaarten</span>
                        <span>•</span>
                        <span className="fav-owner">{set.owner_name}</span>
                      </div>

                      <span className="fav-cta" aria-hidden="true">
                        Bekijk →
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
