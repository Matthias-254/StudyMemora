import React from "react";
import "../../styles/pages/general/Community.css";
import Navbar from "../../components/Navbar.jsx";
import Footer from "../../components/Footer.jsx";
import "./OverOns.css";

export default function OverOns() {
  return ( 
    <><header>
          <Navbar />
      </header><main className="overons">
              {/* Hero */}
              <section className="overons-hero">
                  <h1>Slimmer studeren voor elke student</h1>
                  <p>
                      StudyMemora is ontstaan uit de frustratie van studenten die moeite
                      hebben om efficiënt te studeren. Wij geloven dat leren leuk,
                      effectief en toegankelijk moet zijn voor iedereen.
                  </p>
              </section>

              {/* Onze Missie */}
              <section className="overons-missie">
                  <div className="missie-tekst">
                      <h2>Onze Missie</h2>
                      <p>
                          StudyMemora heeft als doel om studenten te helpen sneller, slimmer
                          en efficiënter te studeren door middel van AI-technologie en
                          community-learning. We willen studiestress verminderen en betere
                          resultaten mogelijk maken.
                      </p>

                      <ul className="missie-lijst">
                          <li>
                              <span className="icon-placeholder" />
                              <span>Efficiënt leren met bewezen methoden</span>
                          </li>
                          <li>
                              <span className="icon-placeholder" />
                              <span>Kennisdeling binnen de community</span>
                          </li>
                          <li>
                              <span className="icon-placeholder" />
                              <span>Privacy en veiligheid voorop</span>
                          </li>
                          <li>
                              <span className="icon-placeholder" />
                              <span>AI-powered flashcard generatie</span>
                          </li>
                      </ul>
                  </div>

                  <aside className="missie-box">
                      <h3>Ontwikkeld voor EHB studenten</h3>
                      <p>
                          StudyMemora is speciaal ontworpen voor studenten van de
                          Erasmushogeschool Brussel en andere hogeronderwijsinstellingen in
                          België.
                      </p>
                  </aside>
              </section>

              {/* Probleem & Oplossing */}
              <section className="overons-problem-solution">
                  <h2>Het Probleem &amp; Onze Oplossing</h2>

                  <div className="problem-solution-grid">
                      <article className="kaart probleem">
                          <h3>Het Probleem</h3>
                          <ul>
                              <li>Studenten verliezen veel tijd aan handmatig samenvatten</li>
                              <li>Geen overzicht over grote hoeveelheden leerstof</li>
                              <li>Onzekerheid over welke studiemethode werkt</li>
                              <li>Studiestress en gebrek aan motivatie</li>
                          </ul>
                      </article>

                      <article className="kaart oplossing">
                          <h3>Onze Oplossing</h3>
                          <ul className="checklist">
                              <li>AI genereert automatisch flashcards uit je documenten</li>
                              <li>Overzichtelijke sets per vak en onderwerp</li>
                              <li>Bewezen spaced repetition technieken</li>
                              <li>Community motivatie door delen en likes</li>
                          </ul>
                      </article>
                  </div>
              </section>

              {/* Call to Action */}
              <section className="overons-cta">
                  <div className="cta-box">
                      <h2>Klaar om te beginnen?</h2>
                      <p>
                          Word onderdeel van de StudyMemora community en ontdek een nieuwe
                          manier van studeren.
                      </p>
                      <button className="cta-button">Gratis Registreren</button>
                  </div>
              </section>
          </main>
          <Footer />
          </>
          
  );
}