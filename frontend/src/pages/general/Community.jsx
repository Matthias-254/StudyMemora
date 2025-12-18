import { useState, useEffect } from "react";
import "../../styles/pages/general/Community.css";
import Navbar from "../../components/Navbar.jsx";
import Footer from "../../components/Footer.jsx";

const API_URL = "http://localhost:3000/api/community/sets";

export default function Community() {
  // State
  const [sets, setSets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  // Fetch sets bij laden pagina
  useEffect(() => {
    fetchSets();
  }, []);

  async function fetchSets(search = "") {
    try {
      setLoading(true);

      // Bouw URL met query parameters
      const params = new URLSearchParams();
      if (search.trim()) {
        params.append("search", search.trim());
      }

      const url = params.toString() ? `${API_URL}?${params}` : API_URL;
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error("Kon sets niet ophalen");
      }

      const data = await response.json();
      setSets(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  // Zoekfunctie - wordt aangeroepen bij Enter of knop klik
  function handleSearch(e) {
    e.preventDefault();
    fetchSets(searchQuery);
  }

  return (
    <div className="community-page">

      <Navbar />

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

        <select>
          <option>School/Universiteit</option>
          <option>EHB</option>
          <option>KULeuven</option>
          <option>UGent</option>
          <option>VUB</option>
        </select>

        <select>
          <option>Type Opleidingen</option>
        </select>

        <select>
          <option>Jaar</option>
          <option>1</option>
          <option>2</option>
          <option>3</option>
        </select>

        <select>
          <option>Type vaknaam</option>
        </select>
      </form>

      {/* Loading state */}
      {loading && <p className="community-loading">Laden...</p>}

      {/* Error state */}
      {error && <p className="community-error">{error}</p>}

      {/* Geen sets gevonden */}
      {!loading && !error && sets.length === 0 && (
        <p className="community-empty">Geen flashcard sets gevonden.</p>
      )}

      {/* Set cards - nog hardcoded, wordt stap 4 */}
      <div className="set-grid">

        <div className="set-card">
          <span className="tag">Nederlands</span>
          <h3>Nederlandse Grammatica</h3>
          <p>Werkwoorden, zinsconstructies en meer.</p>
          <button className="open-btn">Openen</button>
        </div>

        <div className="set-card">
          <span className="tag">Biologie</span>
          <h3>Biologie: Celstructuur</h3>
          <p>Alles over cellen, mitose, meiose en organellen.</p>
          <button className="open-btn">Openen</button>
        </div>

        <div className="set-card">
          <span className="tag">Wiskunde</span>
          <h3>Statistiek Formules</h3>
          <p>Belangrijke concepten uit statistiek.</p>
          <button className="open-btn">Openen</button>
        </div>

      </div>

      <Footer />

    </div>
  );
}
