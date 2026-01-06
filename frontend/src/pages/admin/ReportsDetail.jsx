import { useNavigate, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import AdminSideNav from "../../components/AdminSideNav";
import "../../styles/pages/admin/ReportsDetail.css";

export default function ReportsDetail() {
  // Navigatie gebruiken om terug te gaan naar de lijst
  const navigate = useNavigate();

  // Het id van de melding ophalen uit de URL
  const { id } = useParams();

  // De geselecteerde melding
  const [report, setReport] = useState(null);

  // States om de laadstatus en fouten te beheren
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Tekst voor de waarschuwing die de admin kan sturen
  const [warningText, setWarningText] = useState("");

  // Melding ophalen zodra de pagina opent of het id verandert
  useEffect(() => {
    setLoading(true);

    fetch(`http://localhost:3000/api/admin/reports/${id}`)
      .then(async (res) => {
        // Als de API faalt, tonen we een foutmelding
        if (!res.ok) throw new Error(await res.text());
        return res.json();
      })
      // De opgehaalde melding opslaan
      .then(setReport)
      // Eventuele fout opslaan
      .catch((e) => setError(e.message))
      // Laden stoppen, ongeacht succes of fout
      .finally(() => setLoading(false));
  }, [id]);

  // Actie: melding sluiten (niet terecht)
  const closeReport = async () => {
    await fetch(`http://localhost:3000/api/admin/reports/${id}/close`, {
      method: "PATCH",
    });

    // Na actie terug naar overzicht
    navigate("/admin/reports");
  };

  // Actie: de volledige flashcard set verbergen
  const hideSet = async () => {
    await fetch(`http://localhost:3000/api/admin/reports/${id}/hide-set`, {
      method: "PATCH",
    });

    navigate("/admin/reports");
  };

  // Actie: de volledige flashcard set verwijderen
  const deleteSet = async () => {
    await fetch(`http://localhost:3000/api/admin/reports/${id}/delete-set`, {
      method: "PATCH",
    });

    navigate("/admin/reports");
  };

  // Actie: waarschuwing sturen naar de gebruiker
  const sendWarning = async () => {
    await fetch(`http://localhost:3000/api/admin/reports/${id}/warn`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: warningText }),
    });

    // Tekstveld leegmaken na verzenden
    setWarningText("");
    alert("Waarschuwing verstuurd!");
  };

  return (
    <div className="admin-layout">
      <AdminSideNav />

      <main className="admin-content report-detail">
        {/* Tijdens het laden tonen we een simpele boodschap */}
        {loading && <div className="no-reports">Laden...</div>}

        {/* Als er iets misgaat met de API */}
        {error && <div className="no-reports">Fout: {error}</div>}

        {/* De inhoud wordt pas getoond als de melding is opgehaald */}
        {report && (
          <>
            {/* Terugknop naar het overzicht */}
            <button
              className="back-link"
              onClick={() => navigate("/admin/reports")}
            >
              ← Terug naar meldingen
            </button>

            <h1 className="page-title">Melding bekijken</h1>
            <p className="page-subtitle">
              Beoordeel of deze melding terecht is
            </p>

            {/* Algemene info over de melding */}
            <section className="card report-info">
              <div className="info-grid">
                <div>
                  <label>Gerapporteerde set</label>
                  <span>{report?.set_title}</span>
                </div>
                <div>
                  <label>Gerapporteerd door</label>
                  <span>{report?.reported_by}</span>
                </div>
                <div>
                  <label>Reden</label>
                  <span>{report?.reason}</span>
                </div>
                <div>
                  <label>Datum</label>
                  <span>
                    {new Date(report?.created_at).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </section>

            {/* Voorbeeld van flashcards uit de gerapporteerde set */}
            <section className="card flashcards">
              <h2>Flashcards set</h2>

              {[1, 2].map((i) => (
                <div key={i} className="flashcard">
                  <div className="flashcard-col">
                    <label>Vraag</label>
                    <div className="flashcard-box">Een vieze woord</div>
                  </div>

                  <div className="flashcard-col">
                    <label>Antwoord</label>
                    <div className="flashcard-box">Een vieze woord</div>
                  </div>
                </div>
              ))}
            </section>

            {/* Acties die de admin kan uitvoeren */}
            <section className="actions">
              {/* Als de melding niet terecht is */}
              <div className="card action-card">
                <h3>✕ Melding niet terecht</h3>
                <button className="btn neutral" onClick={closeReport}>
                  Melding sluiten
                </button>
              </div>

              {/* Als de melding wel terecht is */}
              <div className="card action-card danger">
                <h3>✓ Melding terecht</h3>

                <button className="btn warning" onClick={sendWarning}>
                  ⚠ Waarschuwing sturen
                </button>
                <button className="btn hide" onClick={hideSet}>
                  🙈 Set verbergen
                </button>
                <button className="btn delete" onClick={deleteSet}>
                  🗑 Set verwijderen
                </button>

                {/* Extra uitleg en invoer voor waarschuwing */}
                <div className="warning-box">
                  <h4>Gebruiker waarschuwen</h4>
                  <p>
                    Stuur een waarschuwing naar Jan Kevin.
                    Geef een duidelijke reden.
                  </p>

                  <textarea
                    placeholder="Reden voor waarschuwing..."
                    value={warningText}
                    onChange={(e) => setWarningText(e.target.value)}
                  />

                  <div className="warning-actions">
                    <button className="btn neutral">Annuleren</button>
                    <button className="btn send" onClick={sendWarning}>
                      Versturen
                    </button>
                  </div>
                </div>
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}
