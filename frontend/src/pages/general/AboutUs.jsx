import React from "react";
import { useNavigate } from "react-router-dom";
import "../../styles/pages/general/AboutUs.css";
import Navbar from "../../components/Navbar.jsx";
import Footer from "../../components/Footer.jsx";

export default function AboutUs() {
  const navigate = useNavigate();

  return (
    // Hoofdcontainer van de Over ons pagina
    <div className="overons-page">

      {/* Navigatiebalk */}
      <Navbar />

      <main className="overons">

        {/* ===== HERO SECTIE ===== */}
        <header className="overons-hero">
          <h1>Slimmer studeren voor elke student</h1>
          <p className="subtitle">
            StudyMemora is ontstaan uit de frustratie van studenten die moeite hebben om efficiënt te studeren.
            Wij geloven dat leren leuk, effectief en toegankelijk moet zijn voor iedereen.
          </p>
        </header>

        {/* ===== MISSIE + ZIJTEKST ===== */}
        <section className="overons-grid">

          {/* Missie kaart */}
          <article className="overons-card">
            <h2>Onze Missie</h2>
            <p>
              StudyMemora heeft als doel om studenten te helpen sneller, slimmer en efficiënter te studeren
              door middel van AI-technologie en community-learning. We willen studiestress verminderen en
              betere resultaten mogelijk maken.
            </p>

            {/* Opsomming van kernwaarden / features */}
            <ul className="overons-list">
              <li><span className="bullet" /> Efficiënt leren met bewezen methoden</li>
              <li><span className="bullet" /> Kennisdeling binnen de community</li>
              <li><span className="bullet" /> Privacy en veiligheid voorop</li>
              <li><span className="bullet" /> AI-powered flashcard generatie</li>
            </ul>
          </article>

          {/* Side kaart met doelgroep */}
          <aside className="overons-card side">
            <h2>Ontwikkeld voor studenten</h2>
            <p>
              StudyMemora is speciaal ontworpen voor studenten van de Erasmushogeschool Brussel en andere
              hogeronderwijsinstellingen in België.
            </p>
          </aside>
        </section>

        {/* ===== PROBLEEM & OPLOSSING TITEL ===== */}
        <h2 className="section-title">Het Probleem &amp; Onze Oplossing</h2>

        {/* ===== PROBLEEM / OPLOSSING SECTIE ===== */}
        <section className="overons-grid two">

          {/* Probleem kaart */}
          <article className="overons-card probleem">
            <span className="tag tag-probleem">Probleem</span>
            <h3>Het Probleem</h3>

            {/* Lijst met problemen die studenten ervaren */}
            <ul className="overons-list simple">
              <li>Studenten verliezen veel tijd aan handmatig samenvatten</li>
              <li>Geen overzicht over grote hoeveelheden leerstof</li>
              <li>Onzekerheid over welke studiemethode werkt</li>
              <li>Studiestress en gebrek aan motivatie</li>
            </ul>
          </article>

          {/* Oplossing kaart */}
          <article className="overons-card oplossing">
            <span className="tag tag-oplossing">Oplossing</span>
            <h3>Onze Oplossing</h3>

            {/* Checklist met voordelen van het platform */}
            <ul className="overons-list simple checklist">
              <li>AI genereert automatisch flashcards uit je documenten</li>
              <li>Overzichtelijke sets per vak en onderwerp</li>
              <li>Bewezen spaced repetition technieken</li>
              <li>Community motivatie door delen en likes</li>
            </ul>

            {/* Call-to-action */}
            <div className="cta-row">
              <button className="open-btn" onClick={() => navigate("/signup")}>
                Gratis Registreren
              </button>
            </div>
          </article>
        </section>
      </main>

      {/* Footer onderaan */}
      <Footer />
    </div>
  );
}