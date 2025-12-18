import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function UpdateProfile() {
  const navigate = useNavigate();

  const [schools, setSchools] = useState([]);
  const [programmes, setProgrammes] = useState([]);

  const [form, setForm] = useState({
    school_id: "",
    study_program: "",
    password: "",
  });

  // Haal dropdown data op (enkel PUBLIC flashcards)
  useEffect(() => {
    const token = localStorage.getItem("token");

    fetch("/api/users/profile-options", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then(res => res.json())
      .then(data => {
        setSchools(data.schools);
        setProgrammes(data.programmes);
      });
  }, []);

  const submit = async () => {
    const token = localStorage.getItem("token");

    const res = await fetch("/api/users/me", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(form),
    });

    if (res.ok) {
      navigate("/profile");
    }
  };

  return (
    <>
      <h1>Mijn profiel bewerken</h1>

      <select
        value={form.school_id}
        onChange={e => setForm({ ...form, school_id: e.target.value })}
      >
        <option value="">Selecteer school</option>
        {schools.map(s => (
          <option key={s.id} value={s.id}>
            {s.name}
          </option>
        ))}
      </select>

      <select
        value={form.study_program}
        onChange={e => setForm({ ...form, study_program: e.target.value })}
      >
        <option value="">Selecteer opleiding</option>
        {programmes.map(p => (
          <option key={p} value={p}>
            {p}
          </option>
        ))}
      </select>

      <input
        type="password"
        placeholder="Wachtwoord"
        value={form.password}
        onChange={e => setForm({ ...form, password: e.target.value })}
      />

      <button onClick={submit}>Bewerkingen opslaan</button>
      <button onClick={() => navigate("/profile")}>Annuleren</button>
    </>
  );
}
