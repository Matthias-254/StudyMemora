import React, { useState } from "react";
import "../../styles/pages/general/Contact.css";
import Navbar from "../../components/Navbar.jsx";
import Footer from "../../components/Footer.jsx";

export default function Contact() {
  const [subject, setSubject] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [agreed, setAgreed] = useState(false);

  const isFormValid =
    subject.trim() !== "" &&
    email.trim() !== "" &&
    message.trim() !== "" &&
    agreed;

  return (
    <div className="contact-page">
      <Navbar />

      <div className="contact-form-container">
        <div className="contact-wrapper">
          <h1 className="contact-title">Contacteer ons</h1>

          <form
            className="contact-form"
            onSubmit={async (e) => {
              e.preventDefault();
              if (!isFormValid) return;

              try {
                const res = await fetch("http://localhost:3000/api/contact", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ subject, email, message }),
                });

                if (!res.ok) {
                  const txt = await res.text();
                  throw new Error(txt || "Verzenden mislukt");
                }

                alert("Formulier succesvol verzonden!");
                setSubject("");
                setEmail("");
                setMessage("");
                setAgreed(false);
              } catch (err) {
                alert("Fout: " + err.message);
              }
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
      </div>

      <Footer />
    </div>
  );
}
