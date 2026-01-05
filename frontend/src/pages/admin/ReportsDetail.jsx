import { useNavigate, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import AdminSideNav from "../../components/AdminSideNav";
import "../../styles/pages/admin/ReportsDetail.css";

export default function ReportsDetail() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [warningText, setWarningText] = useState("");

  useEffect(() => {
    setLoading(true);
    fetch(`http://localhost:3000/api/admin/reports/${id}`)
      .then(async (res) => {
        if (!res.ok) throw new Error(await res.text());
        return res.json();
      })
      .then(setReport)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [id]);

  const closeReport = async () => {
    await fetch(`http://localhost:3000/api/admin/reports/${id}/close`, {
      method: "PATCH",
    });
    navigate("/admin/reports");
  };

  const hideSet = async () => {
    await fetch(`http://localhost:3000/api/admin/reports/${id}/hide-set`, {
      method: "PATCH",
    });
    navigate("/admin/reports");
  };

  const deleteSet = async () => {
    await fetch(`http://localhost:3000/api/admin/reports/${id}/delete-set`, {
      method: "PATCH",
    });
    navigate("/admin/reports");
  };

  const sendWarning = async () => {
    await fetch(`http://localhost:3000/api/admin/reports/${id}/warn`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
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
