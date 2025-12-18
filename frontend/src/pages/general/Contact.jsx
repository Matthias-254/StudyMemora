import React, { useState } from "react";
import "../../styles/pages/general/Contact.css";
import Navbar from "../../components/Navbar.jsx";
import Footer from "../../components/Footer.jsx";

export default function Contact() {
  const [subject, setSubject] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [agreed, setAgreed] = useState(false);

  // alles moet ingevuld zijn + akkoord privacybeleid
  const isFormValid =
    subject.trim() !== "" &&
    email.trim() !== "" &&
    message.trim() !== "" &&
    agreed;

  return (
    <div className="contact-page">
      <Navbar />
      <h1 className="contact-title">Contacteer ons</h1>

      <div className="contact-form-container">
        <form
          className="contact-form"
          onSubmit={(e) => {
            e.preventDefault();
            if (!isFormValid) return;
            alert("Formulier succesvol verzonden!");
          }}
        >
          <label>Onderwerp:</label>
          <input
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Vul het onderwerp in..."
            required
          />

          <label>E-mailadres:</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Vul je e-mailadres in..."
            required
          />

          <label>Bericht:</label>
          <textarea
            rows="5"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Typ hier je bericht..."
            required
          />

          {/* Privacybeleid checkbox + link naar PDF */}
          <div className="privacy-row">
            <input
              type="checkbox"
              id="privacy"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
            />
            <label htmlFor="privacy">
              Ik ga akkoord met het{" "}
              <a
                href="/privacybeleid.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="privacy-link"
              >
                privacybeleid
              </a>
            </label>
          </div>

          <button
            className="contact-btn"
            disabled={!isFormValid}
            style={!isFormValid ? { opacity: 0.6, cursor: "not-allowed" } : {}}
          >
            Verzenden
          </button>
        </form>
      </div>
      <Footer />
    </div>
  );
}
