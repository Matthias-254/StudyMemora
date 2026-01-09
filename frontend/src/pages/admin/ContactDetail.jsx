// React imports voor state en lifecycle
import { useEffect, useState } from "react";

// Router imports om parameters uit de URL te halen en om te navigeren
import { useNavigate, useParams } from "react-router-dom";

// Sidebar component (links in beeld)
import AdminSideNav from "../../components/AdminSideNav";

// Styles voor deze pagina
import "../../styles/pages/admin/Reports.css";
import "../../styles/pages/admin/ContactDetail.css";

export default function ContactDetail() {
  // Het id van het contactbericht komt uit de URL
  const { id } = useParams();

  // Om terug te kunnen navigeren
  const navigate = useNavigate();

  // State voor de data van het bericht
  const [data, setData] = useState(null);

  // States om laden & fouten aan te tonen
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const token = localStorage.getItem("token");

  // Bij het openen van de pagina: data ophalen van de backend
  useEffect(() => {
    setLoading(true);

    fetch(`http://localhost:3000/api/admin/contact/${id}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then(async (res) => {
        // Als de backend een fout terugstuurt, tonen we die
        if (!res.ok) {
          const text = await res.text();
          throw new Error(text || `HTTP ${res.status}`);
        }
        return res.json();
      })
      .then((json) => setData(json))      // Data opslaan
      .catch((err) => setError(err.message)) // Fout opslaan
      .finally(() => setLoading(false));     // Laden stopt
  }, [id, token]);

  return (
    <div className="admin-layout">
      {/* Sidebar links */}
      <AdminSideNav />

      <main className="admin-content contact-detail">

        {/* Terug-knop bovenaan */}
        <button
          className="contact-back"
          onClick={() => navigate("/admin/reports")}
        >
          ← Terug
        </button>

        <div className="contact-center">

          {/* Als data nog aan het laden is */}
          {loading && <div className="contact-state">Laden...</div>}

          {/* Als er een fout is */}
          {error && <div className="contact-state">Fout: {error}</div>}

          {/* Pas tonen als de data geladen is */}
          {data && (
            <div className="contact-card">

              {/* Titel van het bericht */}
              <h2 className="contact-title">{data.subject}</h2>

              {/* Afzender informatie */}
              <span className="contact-label">E-mailadres:</span>

              {(() => {
                // Vooraf ingevuld mailto-link (handig voor admin)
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

              <span className="contact-label">Status:</span>
              <p className="contact-meta">{data.status}</p>

              <span className="contact-label">Ontvangen op:</span>
              <p className="contact-meta">
                {new Date(data.created_at).toLocaleString()}
              </p>

              {/* Bericht zelf */}
              <div className="contact-message-wrapper">
                <span className="contact-message-label">Inhoud:</span>
                <div className="contact-message">{data.message}</div>
              </div>

              {/* Actie-knoppen voor admin */}
              <div className="contact-actions">
                {/* Markeer als ongelezen */}
                <button
                  className="btn neutral"
                  onClick={async () => {
                    await fetch(
                      `http://localhost:3000/api/admin/contact/${id}/unread`,
                      {
                        method: "PATCH",
                        headers: {
                          Authorization: `Bearer ${token}`,
                        },
                      }
                    );
                    navigate("/admin/reports");
                  }}
                >
                  Markeer als ongelezen
                </button>

                {/* Verwijder bericht */}
                <button
                  className="btn delete"
                  onClick={async () => {
                    if (!confirm("Zeker verwijderen?")) return;

                    await fetch(
                      `http://localhost:3000/api/admin/contact/${id}`,
                      {
                        method: "DELETE",
                        headers: {
                          Authorization: `Bearer ${token}`,
                        },
                      }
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
