import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import UserSideNav from "../../components/UserSideNav";
import "../../styles/pages/user/UpdateProfile.css"; // optioneel

const API_BASE = "http://localhost:3000";

export default function UpdateProfile() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [schools, setSchools] = useState([]);
  const [programmes, setProgrammes] = useState([]);

  const [form, setForm] = useState({
    school_id: "",
    study_program: "",
    password: "",
  });

  const [error, setError] = useState("");

  /* =========================
     👤 Ingelogde user ophalen
     ========================= */
  useEffect(() => {
    const token = localStorage.getItem("token");

    fetch(`${API_BASE}/api/users/me`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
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
        if (!data) return;

        setUser(data);
        setForm(prev => ({
          ...prev,
          school_id: data.school_id || "",
          study_program: data.study_program || "",
        }));
      })
      .catch(err => {
        console.error("User ophalen mislukt:", err);
      });
  }, [navigate]);

  /* =========================
     📋 Dropdown opties ophalen
     ========================= */
  useEffect(() => {
    const token = localStorage.getItem("token");

    fetch(`${API_BASE}/api/users/profile-options`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then(res => res.json())
      .then(data => {
        setSchools(data.schools || []);
        setProgrammes(data.programmes || []);
      })
      .catch(err => {
        console.error("Profile options error:", err);
      });
  }, []);

  /* =========================
     💾 Opslaan
     ========================= */
  const submit = async () => {
    setError("");

    if (!form.password) {
      setError("Wachtwoord is verplicht");
      return;
    }

    const token = localStorage.getItem("token");

    try {
      const res = await fetch(`${API_BASE}/api/users/me`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.message || "Opslaan mislukt");
        return;
      }

      navigate("/user/profile");
    } catch (err) {
      console.error("Opslaan error:", err);
      setError("Er ging iets mis");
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
          <h1>Mijn profiel bewerken</h1>
        </header>

        <section className="dashboard-section">
          {/* School */}
          <div className="form-group">
            <label>School</label>
            <select
              value={form.school_id}
              onChange={e =>
                setForm({ ...form, school_id: e.target.value })
              }
            >
              <option value="">Selecteer school</option>
              {schools.map(school => (
                <option key={school.id} value={school.id}>
                  {school.name}
                </option>
              ))}
            </select>
          </div>

          {/* Opleiding */}
          <div className="form-group">
            <label>Opleiding</label>
            <select
              value={form.study_program}
              onChange={e =>
                setForm({ ...form, study_program: e.target.value })
              }
            >
              <option value="">Selecteer opleiding</option>
              {programmes.map(p => (
                <option
                  key={p.programme_name}
                  value={p.programme_name}
                >
                  {p.programme_name}
                </option>
              ))}
            </select>
          </div>

          {/* Wachtwoord */}
          <div className="form-group">
            <label>Wachtwoord (verplicht)</label>
            <input
              type="password"
              placeholder="Geef je wachtwoord in"
              value={form.password}
              onChange={e =>
                setForm({ ...form, password: e.target.value })
              }
            />
          </div>

          {error && <p style={{ color: "red" }}>{error}</p>}

          <div style={{ marginTop: "1rem" }}>
            <button onClick={submit}>
              Bewerkingen opslaan
            </button>

            <button
              style={{ marginLeft: "1rem" }}
              onClick={() => navigate("/user/profile")}
            >
              Annuleren
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}
