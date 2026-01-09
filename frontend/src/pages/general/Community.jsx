import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { FiX, FiUser, FiLayers, FiBook, FiCalendar, FiHeart, FiSearch, FiSave } from "react-icons/fi";
import "../../styles/pages/general/Community.css";
import Navbar from "../../components/Navbar.jsx";
import Footer from "../../components/Footer.jsx";
import UserSideNav from "../../components/UserSideNav.jsx";

const API_URL = "http://localhost:3000/api/community/sets";
const SAVED_SEARCHES_URL = "http://localhost:3000/api/saved-searches";

export default function Community() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Check of user ingelogd is
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);
  const [schools, setSchools] = useState([]);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const userData = localStorage.getItem("user");
    if (token && userData) {
      setIsLoggedIn(true);
      setUser(JSON.parse(userData));
    }
  }, []);

  useEffect(() => {
    async function fetchSchools() {
      try {
        const res = await fetch("http://localhost:3000/api/community/schools");
        if (!res.ok) throw new Error("Kon scholen niet laden");
        const data = await res.json();
        setSchools(data);
      } catch (err) {
        console.error(err);
      }
    }

    fetchSchools();
  }, []);

  // State
  const [sets, setSets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState(searchParams.get("search") || "");

  // Filter states - lees uit URL query params
  const [schoolId, setSchoolId] = useState(searchParams.get("school_id") || "");
  const [studyYear, setStudyYear] = useState(searchParams.get("study_year") || "");
  const [programmeName, setProgrammeName] = useState(searchParams.get("programme_name") || "");
  const [courseName, setCourseName] = useState(searchParams.get("course_name") || "");

  // Save search states
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [saveSearchName, setSaveSearchName] = useState("");
  const [saveError, setSaveError] = useState("");
  const [saveSuccess, setSaveSuccess] = useState("");

  // Info modal states
  const [showInfoModal, setShowInfoModal] = useState(false);
  const [infoSet, setInfoSet] = useState(null);
  const [infoLoading, setInfoLoading] = useState(false);

  // Like busy state (om spam klikken te vermijden)
  const [likingIds, setLikingIds] = useState(new Set());

  // Fetch sets bij laden pagina (en bij URL params change)
  useEffect(() => {
    fetchSets();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  async function fetchSets() {
    try {
      setLoading(true);
      setError("");

      const params = new URLSearchParams();
      if (searchQuery.trim()) params.append("search", searchQuery.trim());
      if (schoolId) params.append("school_id", schoolId);
      if (studyYear) params.append("study_year", studyYear);
      if (programmeName.trim()) params.append("programme_name", programmeName.trim());
      if (courseName.trim()) params.append("course_name", courseName.trim());

      const url = params.toString() ? `${API_URL}?${params}` : API_URL;

      // ✅ Token meesturen als ingelogd => backend kan is_liked meegeven
      const token = localStorage.getItem("token");
      const response = await fetch(url, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });

      if (!response.ok) throw new Error("Kon sets niet ophalen");
      const data = await response.json();
      setSets(data);
    } catch (err) {
      setError(err.message || "Er is iets misgelopen");
    } finally {
      setLoading(false);
    }
  }

  function handleSearch(e) {
    e.preventDefault();
    fetchSets();
  }

  // Fetch set info voor modal
  async function fetchSetInfo(setId) {
    setInfoLoading(true);
    setShowInfoModal(true);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`http://localhost:3000/api/flashcard-sets/${setId}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) throw new Error("Kon info niet laden");
      const data = await res.json();
      setInfoSet(data.set);
    } catch (err) {
      console.error(err);
      setInfoSet(null);
    } finally {
      setInfoLoading(false);
    }
  }

  // Check of er filters actief zijn
  function hasActiveFilters() {
    return searchQuery.trim() || schoolId || studyYear || programmeName.trim() || courseName.trim();
  }

  // Zoekopdracht opslaan
  async function handleSaveSearch(e) {
    e.preventDefault();
    setSaveError("");
    setSaveSuccess("");

    if (!saveSearchName.trim()) {
      setSaveError("Geef je zoekopdracht een naam.");
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(SAVED_SEARCHES_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: saveSearchName.trim(),
          school_id: schoolId || null,
          study_year: studyYear || null,
          programme_name: programmeName.trim() || null,
          course_name: courseName.trim() || null,
          title_query: searchQuery.trim() || null,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Kon niet opslaan");
      }

      setSaveSuccess("Zoekopdracht opgeslagen!");
      setSaveSearchName("");
      setTimeout(() => {
        setShowSaveModal(false);
        setSaveSuccess("");
      }, 1500);
    } catch (err) {
      setSaveError(err.message);
    }
  }

  // ✅ LIKE TOGGLE
  async function toggleLike(setId) {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }

    if (likingIds.has(setId)) return;

    const current = sets.find((s) => s.id === setId);
    if (!current) return;

    const wasLiked = !!current.is_liked;

    // mark busy
    setLikingIds((prev) => new Set(prev).add(setId));

    // optimistic update
    setSets((prev) =>
      prev.map((s) => {
        if (s.id !== setId) return s;
        return {
          ...s,
          is_liked: wasLiked ? 0 : 1,
          like_count: Math.max(0, (s.like_count || 0) + (wasLiked ? -1 : 1)),
        };
      })
    );

    try {
      const res = await fetch(`${API_URL}/${setId}/like`, {
        method: wasLiked ? "DELETE" : "POST",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) throw new Error("Like actie mislukt");
    } catch (e) {
      // rollback
      setSets((prev) =>
        prev.map((s) => {
          if (s.id !== setId) return s;
          return {
            ...s,
            is_liked: wasLiked ? 1 : 0,
            like_count: Math.max(0, (s.like_count || 0) + (wasLiked ? +1 : -1)),
          };
        })
      );
    } finally {
      setLikingIds((prev) => {
        const next = new Set(prev);
        next.delete(setId);
        return next;
      });
    }
  }

  // Shared content voor beide layouts
  const communityContent = (
    <>
      <h1>Ontdek Flashcards</h1>
      <p className="subtitle">
        Vind de perfecte flashcardsets van medestudenten en verbeter je leerervaring.
      </p>

      <form className="filter-row" onSubmit={handleSearch}>
        <div className="search-input-wrapper">
          <FiSearch className="search-icon" />
          <input
            className="search-input"
            placeholder="Zoek flashcards"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <select value={schoolId} onChange={(e) => setSchoolId(e.target.value)}>
          <option value="">School / Universiteit</option>
          {schools.map((school) => (
            <option key={school.id} value={school.id}>
              {school.name}
            </option>
          ))}
        </select>

        <input
          className="filter-input"
          placeholder="Opleiding"
          value={programmeName}
          onChange={(e) => setProgrammeName(e.target.value)}
        />
        <select value={studyYear} onChange={(e) => setStudyYear(e.target.value)}>
          <option value="">Jaar</option>
          <option value="1">1e jaar</option>
          <option value="2">2e jaar</option>
          <option value="3">3e jaar</option>
        </select>
        <input
          className="filter-input"
          placeholder="Vaknaam"
          value={courseName}
          onChange={(e) => setCourseName(e.target.value)}
        />
        <button type="submit" className="search-btn">
          Zoeken
        </button>
        {isLoggedIn && hasActiveFilters() && (
          <button
            type="button"
            className="save-search-btn"
            onClick={() => setShowSaveModal(true)}
            title="Zoekopdracht opslaan"
          >
            <FiSave size={18} />
          </button>
        )}
      </form>

      {/* Save Search Modal */}
      {showSaveModal && (
        <div className="modal-overlay" onClick={() => setShowSaveModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>Zoekopdracht opslaan</h2>
            <form onSubmit={handleSaveSearch}>
              <input
                type="text"
                placeholder="Naam voor deze zoekopdracht"
                value={saveSearchName}
                onChange={(e) => setSaveSearchName(e.target.value)}
                autoFocus
              />
              {saveError && <p className="modal-error">{saveError}</p>}
              {saveSuccess && <p className="modal-success">{saveSuccess}</p>}
              <div className="modal-buttons">
                <button type="button" onClick={() => setShowSaveModal(false)}>
                  Annuleren
                </button>
                <button type="submit" className="primary">
                  Opslaan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {loading && <p className="community-loading">Laden...</p>}
      {error && <p className="community-error">{error}</p>}
      {!loading && !error && sets.length === 0 && (
        <p className="community-empty">Geen flashcard sets gevonden.</p>
      )}

      {!loading && !error && sets.length > 0 && (
        <>
          <p className="click-hint">Klik op een set voor meer info</p>
          <div className="set-grid">
            {sets.map((set) => (
              <div
                key={set.id}
                className="set-card clickable"
                onClick={() => fetchSetInfo(set.id)}
              >
                <span className="tag">{set.course_name || "Algemeen"}</span>
                <h3>{set.title}</h3>
                <p>{set.description || "Geen beschrijving"}</p>

                <div className="set-card-meta">
                  <span><FiLayers size={14} /> {set.cards_count || 0} kaarten</span>

                  <button
                    type="button"
                    className={`like-btn ${set.is_liked ? "liked" : ""}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleLike(set.id);
                    }}
                    disabled={likingIds.has(set.id)}
                    title={
                      !isLoggedIn
                        ? "Log in om te liken"
                        : set.is_liked
                          ? "Unlike"
                          : "Like"
                    }
                  >
                    <FiHeart
                      size={16}
                      className="heart-icon"
                      fill={set.is_liked ? "currentColor" : "none"}
                    />
                    <span>{set.like_count || 0}</span>
                  </button>
                </div>

                <p className="set-owner">Door: {set.owner_name}</p>

                <button
                  className="open-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate(`/flashcardset/${set.id}`);
                  }}
                >
                  Studeren
                </button>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Info Modal */}
      {showInfoModal && (
        <div className="modal-overlay" onClick={() => setShowInfoModal(false)}>
          <div className="modal-content info-modal" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setShowInfoModal(false)}>
              <FiX />
            </button>

            {infoLoading ? (
              <div className="info-loading">
                <div className="spinner"></div>
                <p>Laden...</p>
              </div>
            ) : infoSet ? (
              <>
                <h2>{infoSet.title}</h2>
                {infoSet.description && <p className="info-desc">{infoSet.description}</p>}

                <div className="info-meta">
                  <div className="info-item">
                    <FiUser /> <span>{infoSet.ownerName}</span>
                  </div>
                  <div className="info-item">
                    <FiLayers /> <span>{infoSet.cardsCount} kaarten</span>
                  </div>
                  {infoSet.subject && (
                    <div className="info-item">
                      <FiBook /> <span>{infoSet.subject}</span>
                    </div>
                  )}
                  <div className="info-item">
                    <FiHeart /> <span>{infoSet.likeCount} likes</span>
                  </div>
                  {infoSet.createdAt && (
                    <div className="info-item">
                      <FiCalendar />{" "}
                      <span>{new Date(infoSet.createdAt).toLocaleDateString("nl-BE")}</span>
                    </div>
                  )}
                </div>

                {(infoSet.schoolName || infoSet.programmeName || infoSet.studyYear) && (
                  <div className="info-tags">
                    {infoSet.schoolName && <span className="tag school">{infoSet.schoolName}</span>}
                    {infoSet.programmeName && (
                      <span className="tag programme">{infoSet.programmeName}</span>
                    )}
                    {infoSet.studyYear && <span className="tag year">Jaar {infoSet.studyYear}</span>}
                  </div>
                )}

                <button className="open-btn" onClick={() => navigate(`/flashcardset/${infoSet.id}`)}>
                  Start Studeren
                </button>
              </>
            ) : (
              <p>Kon info niet laden.</p>
            )}
          </div>
        </div>
      )}
    </>
  );

  // Ingelogde user layout (met sidebar)
  if (isLoggedIn) {
    return (
      <div className="dashboard-layout">
        <UserSideNav active="community" />
        <main className="dashboard-main community-content">{communityContent}</main>
      </div>
    );
  }

  // Niet ingelogde layout (met navbar en footer)
  return (
    <div className="community-page">
      <Navbar />
      {communityContent}
      <Footer />
    </div>
  );
}