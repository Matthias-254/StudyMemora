import React from "react";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import "../../styles/pages/general/Login.css";

export default function Login() {
  return (
    <div className="login-page">
      <Navbar />

      <div className="login-container">
        <h1 className="login-title">Log in</h1>

        <form className="login-form">
          <input 
            type="text" 
            placeholder="E-mailadres of gebruikersnaam" 
            className="login-input"
          />

          <input 
            type="password" 
            placeholder="Wachtwoord"
            className="login-input"
          />

          <button className="login-btn">Inloggen</button>

          <p className="login-small-text">
            Nog geen account?
          </p>

          <button className="register-btn">
            Account aanmaken
          </button>
        </form>
      </div>

      <Footer />
    </div>
  );
}

