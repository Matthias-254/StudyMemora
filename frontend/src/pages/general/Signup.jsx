import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../../styles/pages/general/Signup.css";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";

export default function Signup() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    username: "",
    school: "",
    opleiding: "",
    password: "",
    confirmPassword: "",
  });

  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });

    setErrors({
      ...errors,
      [e.target.name]: "",
    });
    setServerError("");
  }

  function validate() {
    let newErrors = {};

    if (!form.firstName.trim()) newErrors.firstName = "Verplicht veld.";
    if (!form.lastName.trim()) newErrors.lastName = "Verplicht veld.";
    if (!form.email.trim()) newErrors.email = "Verplicht veld.";
    if (!form.username.trim()) newErrors.username = "Verplicht veld.";
    if (!form.password.trim()) newErrors.password = "Verplicht veld.";
    if (!form.confirmPassword.trim()) newErrors.confirmPassword = "Verplicht veld.";

    if (form.password && form.confirmPassword && form.password !== form.confirmPassword) {
      newErrors.confirmPassword = "Wachtwoorden komen niet overeen.";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (!validate()) return;

    setLoading(true);
    setServerError("");

    try {
      const response = await fetch("http://localhost:3000/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (!response.ok) {
        setServerError(data.error || "Registratie mislukt.");
        setLoading(false);
        return;
      }

      // Sla token en user op
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      // Redirect naar dashboard
      navigate("/user/dashboard");
    } catch (err) {
      setServerError("Kan geen verbinding maken met de server.");
      setLoading(false);
    }
  }

  return (
    <div className="signup-page">
      <Navbar />
      <h1 className="signup-title">Account aanmaken</h1>

      <form className="signup-form" onSubmit={handleSubmit}>
        {serverError && <p className="error-msg server-error">{serverError}</p>}

        <div className="form-group">
          <label>Voornaam <span>*</span></label>
          <input
            type="text"
            name="firstName"
            placeholder="Voornaam"
            value={form.firstName}
            onChange={handleChange}
          />
          {errors.firstName && <p className="error-msg">{errors.firstName}</p>}
        </div>

        <div className="form-group">
          <label>Naam <span>*</span></label>
          <input
            type="text"
            name="lastName"
            placeholder="Naam"
            value={form.lastName}
            onChange={handleChange}
          />
          {errors.lastName && <p className="error-msg">{errors.lastName}</p>}
        </div>

        <div className="form-group">
          <label>E-mailadres <span>*</span></label>
          <input
            type="email"
            name="email"
            placeholder="E-mailadres"
            value={form.email}
            onChange={handleChange}
          />
          {errors.email && <p className="error-msg">{errors.email}</p>}
        </div>

        <div className="form-group">
          <label>Gebruikersnaam <span>*</span></label>
          <input
            type="text"
            name="username"
            placeholder="Gebruikersnaam"
            value={form.username}
            onChange={handleChange}
          />
          {errors.username && <p className="error-msg">{errors.username}</p>}
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>School <small>(optioneel)</small></label>
            <input
              type="text"
              name="school"
              placeholder="School"
              value={form.school}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label>Opleiding</label>
            <input
              type="text"
              name="opleiding"
              placeholder="Opleiding"
              value={form.opleiding}
              onChange={handleChange}
            />
          </div>
        </div>

        <div className="form-group">
          <label>Wachtwoord <span>*</span></label>
          <input
            type="password"
            name="password"
            placeholder="Wachtwoord"
            value={form.password}
            onChange={handleChange}
          />
          {errors.password && <p className="error-msg">{errors.password}</p>}
        </div>

        <div className="form-group">
          <label>Wachtwoord bevestiging <span>*</span></label>
          <input
            type="password"
            name="confirmPassword"
            placeholder="Bevestig wachtwoord"
            value={form.confirmPassword}
            onChange={handleChange}
          />
          {errors.confirmPassword && <p className="error-msg">{errors.confirmPassword}</p>}
        </div>

        <button className="signup-btn" type="submit" disabled={loading}>
          {loading ? "Bezig..." : "Account aanmaken"}
        </button>

      </form>
      <Footer />
    </div>
  );
}
