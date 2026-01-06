import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AdminSideNav from "../../components/AdminSideNav";
import "../../styles/pages/admin/Reports.css";

export default function AdminReports() {
  const [reports, setReports] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [tab, setTab] = useState("reports"); // "reports" | "contact"

  const navigate = useNavigate();

  // Reports ophalen
  useEffect(() => {
    fetch("http://localhost:3000/api/admin/reports")
      .then((res) => res.json())
      .then((data) => setReports(data))
      .catch(console.error);
  }, []);

  // Contactberichten ophalen
  useEffect(() => {
    fetch("http://localhost:3000/api/admin/contact")
      .then((res) => res.json())
      .then((data) => setContacts(data))
      .catch(console.error);
  }, []);

  return (
    <div className="admin-layout">
      <AdminSideNav />

      <main className="admin-content">
        <header className="reports-header">
          <h1>Meldingen</h1>
          <p>Beheer gerapporteerde flashcard sets en contactberichten</p>
        </header>

        {/* Tabs */}
        <div className="reports-tabs">
          <button
            className={`tab-btn ${tab === "reports" ? "active" : ""}`}
            onClick={() => setTab("reports")}
          >
            Meldingen
          </button>

          <button
            className={`tab-btn ${tab === "contact" ? "active" : ""}`}
            onClick={() => setTab("contact")}
          >
            Contact
          </button>
        </div>

        <section className="reports-card">
          <div className="reports-card-header">
            <h2>
              {tab === "reports"
                ? `Meldingenlijst (${reports.length})`
                : `Contactberichten (${contacts.length})`}
            </h2>
          </div>

          <div className="reports-list">
            {/* REPORTS */}
            {tab === "reports" &&
              reports.map((report) => (
                <div
                  key={report.id}
                  className="report-row"
                  onClick={() =>
                    navigate(`/admin/reports/${report.id}`)
                  }
                >
                  <div className="report-info">
                    <h3>{report.set_title}</h3>

                    <p className="report-reason">
                      <strong>Reden:</strong> {report.reason}
                    </p>

                    <p className="report-meta">
                      Gerapporteerd door {report.reported_by}
                    </p>
                  </div>

                  <div className="report-actions">
                    <span className="report-date">
                      {new Date(report.created_at).toLocaleDateString()}
                    </span>

                    <button
                      className="report-open"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/admin/reports/${report.id}`);
                      }}
                    >
                      👁 Openen
                    </button>
                  </div>
                </div>
              ))}

            {/* CONTACT */}
            {tab === "contact" &&
              contacts.map((c) => (
                <div
                  key={c.id}
                  className="report-row"
                  onClick={() =>
                    navigate(`/admin/contact/${c.id}`)
                  }
                >
                  <div className="report-info">
                    <h3>{c.subject}</h3>
                    <p className="report-meta">{c.email}</p>
                    <p className="report-meta">
                      Status: {c.status}
                    </p>
                  </div>

                  <div className="report-actions">
                    <span className="report-date">
                      {new Date(c.created_at).toLocaleDateString()}
                    </span>

                    <button
                      className="report-open"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/admin/contact/${c.id}`);
                      }}
                    >
                      👁 Openen
                    </button>
                  </div>
                </div>
              ))}

            {/* EMPTY STATES */}
            {tab === "reports" && reports.length === 0 && (
              <div className="no-reports">
                Geen meldingen gevonden
              </div>
            )}

            {tab === "contact" && contacts.length === 0 && (
              <div className="no-reports">
                Geen contactberichten gevonden
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
