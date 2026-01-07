import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import "../../styles/pages/general/Community.css";
import Navbar from "../../components/Navbar.jsx";
import Footer from "../../components/Footer.jsx";
import UserSideNav from "../../components/UserSideNav.jsx";

const API_URL = "http://localhost:3000/api/community/sets";
const SCHOOL_AUTOCOMPLETE_URL =
  "http://localhost:3000/api/community/autocomplete/schools";
const SAVED_SEARCHES_URL = "http://localhost:3000/api/saved-searches";

export default function Community() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Auth
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const userData = localStorage.getItem("user");
    if (token && userData) {
      setIsLoggedIn(true);
    }
  }, []);

  // Data
  const [sets, setSets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Search & filters
  const [searchQuery, setSearchQuery] = useState(
    searchParams.get("search") || ""
  );

  const [schoolId, setSchoolId] = useState(
    searchParams.get("school_id") || ""
  );
  const [schoolQuery, setSchoolQuery] = useState("");
  const [schoolSuggestions, setSchoolSuggestions] = useState([]);
  const [showSchoolDropdown, setShowSchoolDropdown] = useState(false);

  const [studyYear, setStudyYear] = useState(
    searchParams.get("study_year") || ""
  );
  const [programmeName, setProgrammeName] = useState(
    searchParams.get("programme_name") || ""
  );
  const [courseName, setCourseName] = useState(
    searchParams.get("course_name") || ""
  );

  // Save search
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [saveSearchName, setSaveSearchName] = useState("");
  const [saveError, setSaveError] = useState("");
  const [saveSuccess, setSaveSuccess] = useState("");

  useEffect(() => {
    fetchSets();
  }, [searchParams]);

  async function fetchSets() {
    try {
      setLoading(true);
      const params = new URLSearchParams();

      if (searchQuery.trim()) params.append("search", searchQuery.trim());
      if (schoolId) params.append("school_id", schoolId);
      if (studyYear) params.append("study_year", studyYear);
      if (programmeName.trim())
        params.append("programme_name", programmeName.trim());
      if (courseName.trim())
        params.append("course_name", courseName.trim());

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

  // ✅ SCHOOL AUTOCOMPLETE – verschijnt zodra je typt
  useEffect(() => {
    if (!schoolQuery.trim()) {
      setSchoolSuggestions([]);
      setShowSchoolDropdown(false);
      return;
    }

    setShowSchoolDropdown(true);

    fetch(
      `${SCHOOL_AUTOCOMPLETE_URL}?q=${encodeURIComponent(schoolQuery)}`
    )
      .then((res) => res.json())
      .then((data) => setSchoolSuggestions(data))
      .catch(() => setSchoolSuggestions([]));
  }, [schoolQuery]);

  function handleSearch(e) {
    e.preventDefault();
    setShowSchoolDropdown(false);
    fetchSets();
  }

  function hasActiveFilters() {
    return (
      searchQuery.trim() ||
      schoolId ||
      studyYear ||
      programmeName.trim() ||
      courseName.trim()
    );
  }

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

  const communityContent = (
    <>
      <h1>Ontdek Flashcards</h1>
      <p className="subtitle">
        Vind de perfecte flashcardsets van medestudenten.
      </p>

      <form className="filter-row" onSubmit={handleSearch}>
        <input
          className="search-input"
          placeholder="🔍 Zoek flashcards"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />

        {/* SCHOOL AUTOCOMPLETE */}
        <div className="autocomplete-wrapper">
          <input
            className="filter-input"
            placeholder="School / Universiteit"
            value={schoolQuery}
            onChange={(e) => {
              setSchoolQuery(e.target.value);
              setSchoolId("");
              setShowSchoolDropdown(true);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                setShowSchoolDropdown(false);
              }
            }}
            onBlur={() => {
              setTimeout(() => setShowSchoolDropdown(false), 150);
            }}
          />

          {showSchoolDropdown && (
            <ul className="autocomplete-list">
              {schoolSuggestions.length === 0 ? (
                <li className="autocomplete-empty">Geen resultaten</li>
              ) : (
                schoolSuggestions.map((school) => (
                  <li
                    key={school.id}
                    onClick={() => {
                      setSchoolId(school.id);
                      setSchoolQuery(school.name);
                      setSchoolSuggestions([]);
                      setShowSchoolDropdown(false);
                    }}
                  >
                    {school.name}
                  </li>
                ))
              )}
            </ul>
          )}
        </div>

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
          >
            💾
          </button>
        )}
      </form>

      {loading && <p>Laden...</p>}
      {error && <p>{error}</p>}
      {!loading && !error && sets.length === 0 && (
        <p>Geen flashcard sets gevonden.</p>
      )}

      {!loading && !error && sets.length > 0 && (
        <div className="set-grid">
          {sets.map((set) => (
            <div key={set.id} className="set-card">
              <span className="tag">{set.course_name || "Algemeen"}</span>
              <h3>{set.title}</h3>
              <p>{set.description || "Geen beschrijving"}</p>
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

  return (
    <div className="community-page">
      <Navbar />
      {communityContent}
      <Footer />
    </div>
  );
}
