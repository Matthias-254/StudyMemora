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

  //flashcards state
  const [flashcards, setFlashcards] = useState([]);
  const [flashcardsLoading, setFlashcardsLoading] = useState(false);
  const [flashcardsError, setFlashcardsError] = useState(null);

  const token = localStorage.getItem("token");

  // Melding ophalen zodra de pagina opent of het id verandert
  useEffect(() => {
    setLoading(true);

    fetch(`http://localhost:3000/api/admin/reports/${id}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then(async (res) => {
        if (!res.ok) throw new Error(await res.text());
        return res.json();
      })
      .then(setReport)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [id, token]);

  //Flashcards ophalen voor deze melding
  useEffect(() => {
    if (!id) return;

    setFlashcardsLoading(true);
    setFlashcardsError(null);

    fetch(`http://localhost:3000/api/admin/reports/${id}/flashcards`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then(async (res) => {
        if (!res.ok) throw new Error(await res.text());
        return res.json();
      })
      .then(setFlashcards)
      .catch((e) => setFlashcardsError(e.message))
      .finally(() => setFlashcardsLoading(false));
  }, [id, token]);

  //melding sluiten (niet terecht)
  const closeReport = async () => {
    await fetch(`http://localhost:3000/api/admin/reports/${id}/close`, {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    navigate("/admin/reports");
  };

  //de volledige flashcard set verbergen
  const hideSet = async () => {
    await fetch(`http://localhost:3000/api/admin/reports/${id}/hide-set`, {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    navigate("/admin/reports");
  };

  //de volledige flashcard set verwijderen
  const deleteSet = async () => {
    await fetch(`http://localhost:3000/api/admin/reports/${id}/delete-set`, {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    navigate("/admin/reports");
  };

  //waarschuwing sturen naar de gebruiker
  const sendWarning = async () => {
    await fetch(`http://localhost:3000/api/admin/reports/${id}/warn`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ message: warningText }),
    });

    setWarningText("");
    alert("Waarschuwing verstuurd!");
  };

  return (
    <div className="admin-layout">
      <AdminSideNav />

      <main className="admin-content report-detail">
        {loading && <div className="no-reports">Laden...</div>}
        {error && <div className="no-reports">Fout: {error}</div>}

        {report && (
          <>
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

            {/*compacte flashcards preview */}
            <section className="card flashcards">
              <div className="flashcards-header">
                <h2>Flashcards set</h2>
                <span className="flashcards-meta">
                  {flashcardsLoading
                    ? "Laden..."
                    : flashcardsError
                    ? "Kon flashcards niet laden"
                    : `${flashcards.length} kaart(en) getoond`}
                </span>
              </div>

              {flashcardsError && (
                <div className="flashcards-empty">
                  Fout: {flashcardsError}
                </div>
              )}

              {!flashcardsLoading &&
                !flashcardsError &&
                flashcards.length === 0 && (
                  <div className="flashcards-empty">
                    Geen flashcards gevonden voor deze set.
                  </div>
                )}

              {!flashcardsLoading &&
                !flashcardsError &&
                flashcards.length > 0 && (
                  <div className="flashcards-list">
                    {flashcards.map((card) => (
                      <div key={card.id} className="flashcard-row">
                        <div className="flashcard-cell">
                          <label>Vraag</label>
                          <p className="flashcard-text">
                            {card.question}
                          </p>
                        </div>

                        <div className="flashcard-cell">
                          <label>Antwoord</label>
                          <p className="flashcard-text">
                            {card.answer}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
            </section>

            <section className="actions">
              <div className="card action-card">
                <h3>✕ Melding niet terecht</h3>
                <button className="btn neutral" onClick={closeReport}>
                  Melding sluiten
                </button>
              </div>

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
