import React from "react";
import { useNavigate } from "react-router-dom";

// Icons uit react-icons
import { FiUsers, FiLayers, FiAward, FiCpu, FiUpload, FiShare2, FiZap, FiShield, FiSmartphone } from "react-icons/fi";

import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";

import "../../styles/pages/general/home.css";

function Home() {

  const navigate = useNavigate();

  return (
    // Hoofdcontainer van de homepagina
    <div className="home-root">

      {/* Navigatiebalk bovenaan */}
      <Navbar />

      <div className="home-content">
        <main className="sm-page">

          {/* ===== HERO SECTIE ===== */}
          <section className="sm-hero">
            <div className="sm-container">
              <div className="sm-hero-content">

                {/* Titel */}
                <h1 className="sm-hero-title">
                  Studeer Slimmer
                  <br />
                  Niet Harder
                </h1>

                {/* Subtitle */}
                <p className="sm-hero-subtitle">
                  Transformeer je studiemateriaal naar interactieve flashcards
                  met AI. Deel met medestudenten en haal betere resultaten met
                  minder moeite.
                </p>

                {/* Call-to-action knoppen */}
                <div className="sm-hero-actions">
                  <button
                    className="sm-btn sm-btn-primary"
                    onClick={() => navigate("/signup")}
                  >
                    Gratis Beginnen
                  </button>

                  <button
                    className="sm-btn sm-btn-secondary"
                    onClick={() => navigate("/community")}
                  >
                    Bekijk Flashcards
                  </button>
                </div>

                {/* Statistieken */}
                <div className="sm-stats">
                  <div className="sm-stat">
                    <div className="sm-stat-icon"><FiUsers size={24} /></div>
                    <div className="sm-stat-text">
                      <span className="sm-stat-number">10K+</span>
                      <span className="sm-stat-label">Studenten</span>
                    </div>
                  </div>

                  <div className="sm-stat">
                    <div className="sm-stat-icon"><FiLayers size={24} /></div>
                    <div className="sm-stat-text">
                      <span className="sm-stat-number">50K+</span>
                      <span className="sm-stat-label">Flashcards</span>
                    </div>
                  </div>

                  <div className="sm-stat">
                    <div className="sm-stat-icon"><FiAward size={24} /></div>
                    <div className="sm-stat-text">
                      <span className="sm-stat-number">95%</span>
                      <span className="sm-stat-label">Slaagkans</span>
                    </div>
                  </div>
                </div>

              </div>
            </div>
          </section>

          {/* ===== FEATURES SECTIE ===== */}
          <section className="sm-features-section">
            <div className="sm-container">

              {/* Features header */}
              <div className="sm-features-header">
                <button className="sm-features-chip">Features</button>
                <h2 className="sm-features-title">
                  Alles wat je nodig hebt om te excelleren
                </h2>
                <p className="sm-features-subtitle">
                  StudyMemora combineert AI-technologie met bewezen
                  studiemethoden voor maximaal resultaat.
                </p>
              </div>

              {/* Grid met feature kaarten */}
              <div className="sm-features-grid">

                {/* Feature kaart */}
                <article className="sm-card">
                  <div className="sm-card-icon"><FiCpu size={28} /></div>
                  <h3 className="sm-card-title">AI Flashcard Generator</h3>
                  <p className="sm-card-text">
                    Upload je PDF of PowerPoint en laat AI automatisch
                    flashcards genereren. Bespaar uren aan handmatig werk.
                  </p>
                </article>

                <article className="sm-card">
                  <div className="sm-card-icon"><FiUpload size={28} /></div>
                  <h3 className="sm-card-title">Eenvoudig Uploaden</h3>
                  <p className="sm-card-text">
                    Sleep je studiemateriaal naar de app en binnen seconden heb
                    je een complete flashcardset klaar.
                  </p>
                </article>

                <article className="sm-card">
                  <div className="sm-card-icon"><FiShare2 size={28} /></div>
                  <h3 className="sm-card-title">Community Learning</h3>
                  <p className="sm-card-text">
                    Deel je sets met medestudenten, geef likes en leer samen.
                    Kennisdeling maakt iedereen sterker.
                  </p>
                </article>

                <article className="sm-card">
                  <div className="sm-card-icon"><FiZap size={28} /></div>
                  <h3 className="sm-card-title">Snelle Study Mode</h3>
                  <p className="sm-card-text">
                    Focus op wat je moet leren met onze afleidingsvrije
                    studiemodus. Swipe door kaarten en track je voortgang.
                  </p>
                </article>

                <article className="sm-card">
                  <div className="sm-card-icon"><FiShield size={28} /></div>
                  <h3 className="sm-card-title">GDPR Compliant</h3>
                  <p className="sm-card-text">
                    Je data is veilig. Versleutelde opslag, EU-servers en
                    volledige controle over je gegevens.
                  </p>
                </article>

                <article className="sm-card">
                  <div className="sm-card-icon"><FiSmartphone size={28} /></div>
                  <h3 className="sm-card-title">Mobiel Vriendelijk</h3>
                  <p className="sm-card-text">
                    Studeer overal: in de trein, op de bus, of thuis in bed.
                    Responsive design voor elk apparaat.
                  </p>
                </article>
              </div>
            </div>
          </section>
        </main>
      </div>

      {/* Footer onderaan */}
      <Footer />
    </div>
  );
}

export default Home;