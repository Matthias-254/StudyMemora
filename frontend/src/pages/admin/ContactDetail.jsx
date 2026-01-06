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
          className="back-link contact-back"
          onClick={() => navigate("/admin/contact")}
        >
          ← Terug
        </button>

        <div className="contact-center">
          {loading && <div className="contact-state">Laden...</div>}

          {error && <div className="contact-state">Fout: {error}</div>}

          {data && (
            <div className="reports-card contact-card">
              <div className="contact-header">
                <div>
                  <span className="contact-label">Titel</span>
                  <h2 className="contact-title">{data.subject}</h2>

                  <span className="contact-label">E-mailadres</span>
                  <p className="contact-meta">{data.email}</p>

                  <span className="contact-label">Status</span>
                  <p className="contact-meta">{data.status}</p>

                  <span className="contact-label">Ontvangen op</span>
                  <p className="contact-meta">
                    {new Date(data.created_at).toLocaleString()}
                  </p>
                </div>
              </div>

              <div className="contact-message-wrapper">
                <span className="contact-label">Inhoud</span>
                <div className="contact-message">{data.message}</div>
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
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
