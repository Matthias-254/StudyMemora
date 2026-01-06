import React, { useState } from "react";
import "../../styles/pages/general/Contact.css";
import Navbar from "../../components/Navbar.jsx";
import Footer from "../../components/Footer.jsx";

export default function Contact() {
  // States voor de invoervelden
  const [subject, setSubject] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [agreed, setAgreed] = useState(false);

  // Controle: alles ingevuld + privacy aangevinkt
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
          onSubmit={async (e) => {
            e.preventDefault(); // voorkomt refresh
            if (!isFormValid) return; // stop als formulier ongeldig is

            try {
              // Verstuur gegevens naar backend
              const res = await fetch("http://localhost:3000/api/contact", {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                },
                body: JSON.stringify({ subject, email, message }),
              });

              // Controleer of verzenden gelukt is
              if (!res.ok) {
                const txt = await res.text();
                throw new Error(txt || "Verzenden mislukt");
              }

              // Succesbericht + formulier leegmaken
              alert("Formulier succesvol verzonden!");
              setSubject("");
              setEmail("");
              setMessage("");
              setAgreed(false);
            } catch (err) {
              // Foutmelding tonen
              alert("Fout: " + err.message);
            }
          }}
        >
          <label>Onderwerp:</label>
          <input
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)} // update subject
            placeholder="Vul het onderwerp in..."
            required
          />

          <label>E-mailadres:</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)} // update email
            placeholder="Vul je e-mailadres in..."
            required
          />

          <label>Bericht:</label>
          <textarea
            rows="5"
            value={message}
            onChange={(e) => setMessage(e.target.value)} // update bericht
            placeholder="Typ hier je bericht..."
            required
          />

          {/* Privacybeleid checkbox */}
          <div className="privacy-row">
            <input
              type="checkbox"
              id="privacy"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)} // akkoord ja/nee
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

          {/* Knop is uitgeschakeld als formulier niet geldig is */}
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
