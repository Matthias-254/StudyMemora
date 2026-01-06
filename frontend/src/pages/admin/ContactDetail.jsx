import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import AdminSideNav from "../../components/AdminSideNav";

import "../../styles/pages/admin/Reports.css";
import "../../styles/pages/admin/ContactDetail.css";

export default function ContactDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);

    fetch(`http://localhost:3000/api/admin/contact/${id}`)
      .then(async (res) => {
        if (!res.ok) {
          const text = await res.text();
          throw new Error(text || `HTTP ${res.status}`);
        }
        return res.json();
      })
      .then((json) => setData(json))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  return (
    <div className="admin-layout">
      <AdminSideNav />

      <main className="admin-content contact-detail">
        <button
          className="contact-back"
          onClick={() => navigate("/admin/reports")}
        >
          ← Terug
        </button>

        {loading && (
          <div className="contact-state">Laden...</div>
        )}

        {error && (
          <div className="contact-state">Fout: {error}</div>
        )}

        {data && (
          <section className="card contact-card">
            <header className="contact-header">
              <div>
                <h1 className="contact-subject">{data.subject}</h1>
                <p className="contact-meta">{data.email}</p>
                <p className="contact-meta">
                  Status: <strong>{data.status}</strong>
                </p>
                <p className="contact-meta">
                  {new Date(data.created_at).toLocaleString()}
                </p>
              </div>
            </header>

            <div className="contact-message">
              {data.message}
            </div>

            <div className="contact-actions">
              <button
                className="btn neutral"
                onClick={async () => {
                  await fetch(
                    `http://localhost:3000/api/admin/contact/${id}/unread`,
                    { method: "PATCH" }
                  );
                  navigate("/admin/reports");
                }}
              >
                Markeer als ongelezen
              </button>

              <button
                className="btn warning"
                onClick={async () => {
                  const reply = prompt("Antwoord:");
                  if (!reply) return;

                  await fetch(
                    `http://localhost:3000/api/admin/contact/${id}/reply`,
                    {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ reply })
                    }
                  );
                  alert("Antwoord verzonden (gelogd)");
                }}
              >
                Beantwoorden
              </button>

              <button
                className="btn delete"
                onClick={async () => {
                  if (!confirm("Zeker verwijderen?")) return;

                  await fetch(
                    `http://localhost:3000/api/admin/contact/${id}`,
                    { method: "DELETE" }
                  );
                  navigate("/admin/reports");
                }}
              >
                Verwijderen
              </button>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
