import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import AdminSideNav from "../../components/AdminSideNav";

import "../../styles/pages/admin/Reports.css";
import "../../styles/pages/admin/ContactDetail.css";

export default function ContactDetail() {
  // Het id van het contactbericht ophalen uit de URL
  const { id } = useParams();

  // Navigatie gebruiken om terug te keren naar het overzicht
  const navigate = useNavigate();

  // Het volledige contactbericht
  const [data, setData] = useState(null);

  // States voor laden en foutafhandeling
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Contactbericht ophalen zodra de pagina opent
  useEffect(() => {
    setLoading(true);

    fetch(`http://localhost:3000/api/admin/contact/${id}`)
      .then(async (res) => {
        // Als de backend een fout terugstuurt, tonen we die
        if (!res.ok) {
          const text = await res.text();
          throw new Error(text || `HTTP ${res.status}`);
        }
        return res.json();
      })
      // De ontvangen data opslaan in state
      .then((json) => setData(json))
      // Eventuele foutmelding bewaren
      .catch((err) => setError(err.message))
      // Laden stoppen, ongeacht het resultaat
      .finally(() => setLoading(false));
  }, [id]);

  return (
    <div className="admin-layout">
      <AdminSideNav />

      <main className="admin-content contact-detail">
        {/* Terug naar het meldingenoverzicht */}
        <button
          className="back-link contact-back"
          onClick={() => navigate("/admin/reports")}
        >
          ← Terug
        </button>

        <div className="contact-center">
          {/* Tijdens het ophalen van data */}
          {loading && <div className="contact-state">Laden...</div>}

          {/* Als er iets misgaat met de API */}
          {error && <div className="contact-state">Fout: {error}</div>}

          {/* De inhoud wordt pas getoond zodra het bericht is geladen */}
          {data && (
            <div className="reports-card contact-card">
              {/* Basisinformatie van het contactbericht */}
              <div className="contact-header">
                <div>
                  <span className="contact-label">Titel</span>
                  <h2 className="contact-title">{data.subject}</h2>

                  <span className="contact-label">E-mailadres</span>

                  {(() => {
                    const subject = `Re: ${data.subject ?? "Contactaanvraag"}`;
                    const body = `Hallo,\n\nBedankt voor je bericht.\n\n---\nOrigineel bericht:\n${data.message ?? ""}\n`;
                    const mailto = `mailto:${data.email}?subject=${encodeURIComponent(
                      subject
                    )}&body=${encodeURIComponent(body)}`;

                    return (
                      <a href={mailto} className="email-link">
                        {data.email}
                      </a>
                    );
                  })()}

                  <span className="contact-label">Status</span>
                  <p className="contact-meta">{data.status}</p>

                  <span className="contact-label">Ontvangen op</span>
                  <p className="contact-meta">
                    {new Date(data.created_at).toLocaleString()}
                  </p>
                </div>
              </div>

              {/* De effectieve inhoud van het bericht */}
              <div className="contact-message-wrapper">
                <span className="contact-label">Inhoud</span>
                <div className="contact-message">{data.message}</div>
              </div>

              {/* Acties die de admin kan uitvoeren */}
              <div className="contact-actions">
                {/* Bericht opnieuw als ongelezen markeren */}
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

                {/* Bericht definitief verwijderen */}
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
