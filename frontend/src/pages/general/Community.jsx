import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "../../styles/pages/general/Community.css";
import Navbar from "../../components/Navbar.jsx";
import Footer from "../../components/Footer.jsx";
import UserSideNav from "../../components/UserSideNav.jsx";

const API_URL = "http://localhost:3000/api/community/sets";

export default function Community() {
  const navigate = useNavigate();

  // Check of user ingelogd is
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const userData = localStorage.getItem("user");
    if (token && userData) {
      setIsLoggedIn(true);
      setUser(JSON.parse(userData));
    }
  }, []);

  // State
  const [sets, setSets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  // Filter states
  const [schoolId, setSchoolId] = useState("");
  const [studyYear, setStudyYear] = useState("");
  const [programmeName, setProgrammeName] = useState("");
  const [courseName, setCourseName] = useState("");

  // Fetch sets bij laden pagina
  useEffect(() => {
    fetchSets();
  }, []);

  async function fetchSets() {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (searchQuery.trim()) params.append("search", searchQuery.trim());
      if (schoolId) params.append("school_id", schoolId);
      if (studyYear) params.append("study_year", studyYear);
      if (programmeName.trim()) params.append("programme_name", programmeName.trim());
      if (courseName.trim()) params.append("course_name", courseName.trim());

      const url = params.toString() ? `${API_URL}?${params}` : API_URL;
      const response = await fetch(url);
      if (!response.ok) throw new Error("Kon sets niet ophalen");
      const data = await response.json();
      setSets(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function handleSearch(e) {
    e.preventDefault();
    fetchSets();
  }

  // Shared content voor beide layouts
  const communityContent = (
    <>
      <h1>Ontdek Flashcards</h1>
      <p className="subtitle">
        Vind de perfecte flashcardsets van medestudenten en verbeter je leerervaring.
      </p>

      <form className="filter-row" onSubmit={handleSearch}>
        <input
          className="search-input"
          placeholder="🔍 Zoek flashcards"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        <select value={schoolId} onChange={(e) => setSchoolId(e.target.value)}>
          <option value="">School/Universiteit</option>
          <option value="1">EHB</option>
          <option value="2">KU Leuven</option>
          <option value="3">UGent</option>
          <option value="4">VUB</option>
          <option value="5">UAntwerpen</option>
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
        <button type="submit" className="search-btn">Zoeken</button>
      </form>

      {loading && <p className="community-loading">Laden...</p>}
      {error && <p className="community-error">{error}</p>}
      {!loading && !error && sets.length === 0 && (
        <p className="community-empty">Geen flashcard sets gevonden.</p>
      )}

      {!loading && !error && sets.length > 0 && (
        <div className="set-grid">
          {sets.map((set) => (
            <div key={set.id} className="set-card">
              <span className="tag">{set.course_name || "Algemeen"}</span>
              <h3>{set.title}</h3>
              <p>{set.description || "Geen beschrijving"}</p>
              <div className="set-card-meta">
                <span>📚 {set.cards_count || 0} kaarten</span>
                <span>❤️ {set.like_count || 0}</span>
              </div>
              <p className="set-owner">Door: {set.owner_name}</p>
              <button
                className="open-btn"
                onClick={() => navigate(`/flashcardset/${set.id}`)}
              >
                Openen
              </button>
            </div>
          ))}
        </div>
      )}
    </>
  );

  // Ingelogde user layout (met sidebar)
  if (isLoggedIn) {
    return (
      <div className="dashboard-layout">
        <UserSideNav active="community" />
        <main className="dashboard-main community-content">
          {communityContent}
        </main>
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
