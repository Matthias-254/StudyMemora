import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import "../../styles/pages/general/Login.css";
import { GoogleLogin } from "@react-oauth/google";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const successMessage = location.state?.message;

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
  }

  const handleGoogleSuccess = (credentialResponse) => {
    console.log("Google response:", credentialResponse);
    // TODO: Send token to backend when implemented
  };

  const handleGoogleError = () => {
    console.log("Login Failed");
  };

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch("http://localhost:3000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Inloggen mislukt.");
        setLoading(false);
        return;
      }

      // Sla token en user op
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      // Redirect naar dashboard op basis van rol
      if (data.user.role === "admin") {
        navigate("/admin/dashboard");
      } else {
        navigate("/user/dashboard");
      }
    } catch (err) {
      setError("Kan geen verbinding maken met de server.");
      setLoading(false);
    }
  }

  return (
    <div className="login-page">
      <Navbar />

      <div className="login-container">
        <h1 className="login-title">Log in</h1>

        <form className="login-form" onSubmit={handleSubmit}>
          {successMessage && <p className="login-success">{successMessage}</p>}
          {error && <p className="login-error">{error}</p>}

          <input
            type="email"
            name="email"
            placeholder="E-mailadres"
            className="login-input"
            value={form.email}
            onChange={handleChange}
            required
          />

          <input
            type="password"
            name="password"
            placeholder="Wachtwoord"
            className="login-input"
            value={form.password}
            onChange={handleChange}
            required
          />

          <button className="login-btn" type="submit" disabled={loading}>
            {loading ? "Bezig..." : "Inloggen"}
          </button>

          <div style={{ marginTop: "15px", display: "flex", justifyContent: "center" }}>
            <GoogleLogin onSuccess={handleGoogleSuccess} onError={handleGoogleError} />
          </div>

          <p className="login-small-text">
            Nog geen account?
          </p>

          <button className="register-btn" type="button" onClick={() => navigate("/signup")}>
            Account aanmaken
          </button>
        </form>
      </div>

      <Footer />
    </div>
  );
}

