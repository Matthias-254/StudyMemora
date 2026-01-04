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

  
  useEffect(() => {
    fetch(`http://localhost:3000/api/admin/reports/${id}`)
      .then(async (res) => {
        if (!res.ok) throw new Error("Melding niet gevonden");
        return res.json();
      })
      .then((data) => setReport(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  return (
    <div className="admin-layout">
      <AdminSideNav />

      <main className="admin-content report-detail">
        {/* 🔧 3.5 Loading & error tonen */}
        {loading && <p>Laden...</p>}
        {error && <p>Fout: {error}</p>}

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
                <button className="btn neutral">Melding sluiten</button>
              </div>

              <div className="card action-card danger">
                <h3>✓ Melding terecht</h3>

                <button className="btn warning">⚠ Waarschuwing sturen</button>
                <button className="btn hide">🙈 Set verbergen</button>
                <button className="btn delete">🗑 Set verwijderen</button>

                <div className="warning-box">
                  <h4>Gebruiker waarschuwen</h4>
                  <p>
                    Stuur een waarschuwing naar Jan Kevin.
                    Geef een duidelijke reden.
                  </p>

                  <textarea placeholder="Reden voor waarschuwing..." />

                  <div className="warning-actions">
                    <button className="btn neutral">Annuleren</button>
                    <button className="btn send">Versturen</button>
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
