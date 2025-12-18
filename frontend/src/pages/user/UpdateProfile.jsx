import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import UserSideNav from "../../components/UserSideNav";
import "../../styles/pages/user/UpdateProfile.css";

const API_BASE = "http://localhost:3000";

export default function UpdateProfile() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [schools, setSchools] = useState([]);
  const [programmes, setProgrammes] = useState([]);

  const [form, setForm] = useState({
    name: "",
    email: "",
    school: "",
    study_program: "",
    password: "",
  });

  const [error, setError] = useState("");

  /* =========================
     👤 User ophalen
     ========================= */
  useEffect(() => {
    const token = localStorage.getItem("token");

    fetch(`${API_BASE}/api/users/me`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(res => res.json())
      .then(data => {
        setUser(data);
        setForm(f => ({
          ...f,
          name: data.name,
          email: data.email,
          study_program: data.study_program || "",
        }));
      });
  }, []);

  /* =========================
     📋 Autocomplete data
     ========================= */
  useEffect(() => {
    const token = localStorage.getItem("token");

    fetch(`${API_BASE}/api/users/profile-options`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(res => res.json())
      .then(data => {
        setSchools(data.schools || []);
        setProgrammes(data.programmes || []);
      });
  }, []);

  /* =========================
     💾 Opslaan
     ========================= */
  const submit = async () => {
    if (!form.password) {
      setError("Wachtwoord is verplicht");
      return;
    }

    const token = localStorage.getItem("token");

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
  };

  if (!user) return <p>Laden...</p>;

  /* =========================
     🔍 Suggestie filters
     ========================= */
  const filteredSchools = schools.filter(s =>
    s.toLowerCase().includes(form.school.toLowerCase())
  );

  const filteredProgrammes = programmes.filter(p =>
    p.toLowerCase().includes(form.study_program.toLowerCase())
  );

  return (
    <div className="dashboard-layout">
      <UserSideNav active="profile" username={user.name} />

      <main className="dashboard-main">
        <header className="dashboard-header">
          <h1>Mijn profiel bewerken</h1>
        </header>

        <section className="dashboard-section">
          {/* Naam */}
          <div className="form-group">
            <label>Naam</label>
            <input
              value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })}
            />
          </div>

          {/* Email */}
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })}
            />
          </div>

          {/* School */}
          <div className="form-group">
            <label>School</label>
            <input
              value={form.school}
              onChange={e => setForm({ ...form, school: e.target.value })}
              placeholder="Typ je school"
            />
            {form.school && (
              <div className="suggestions">
                {filteredSchools.map(s => (
                  <div
                    key={s}
                    onClick={() => setForm({ ...form, school: s })}
                  >
                    {s}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Opleiding */}
          <div className="form-group">
            <label>Opleiding</label>
            <input
              value={form.study_program}
              onChange={e =>
                setForm({ ...form, study_program: e.target.value })
              }
              placeholder="Typ je opleiding"
            />
            {form.study_program && (
              <div className="suggestions">
                {filteredProgrammes.map(p => (
                  <div
                    key={p}
                    onClick={() =>
                      setForm({ ...form, study_program: p })
                    }
                  >
                    {p}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Wachtwoord */}
          <div className="form-group">
            <label>Wachtwoord (verplicht)</label>
            <input
              type="password"
              value={form.password}
              onChange={e =>
                setForm({ ...form, password: e.target.value })
              }
            />
          </div>

          {error && <p className="form-error">{error}</p>}

          <div className="form-actions">
            <button className="save" onClick={submit}>
              Bewerkingen opslaan
            </button>
            <button className="cancel" onClick={() => navigate("/user/profile")}>
              Annuleren
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}
