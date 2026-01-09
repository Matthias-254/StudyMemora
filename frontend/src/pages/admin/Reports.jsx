import { useEffect, useState } from "react"; 
import { useNavigate } from "react-router-dom";
import AdminSideNav from "../../components/AdminSideNav";
import "../../styles/pages/admin/Reports.css";

export default function AdminReports() {
  const [reports, setReports] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [tab, setTab] = useState("reports"); // "reports" | "contact"

  const navigate = useNavigate();

  const token = localStorage.getItem("token");

  // Reports ophalen
  useEffect(() => {
    fetch("http://localhost:3000/api/admin/reports", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => res.json())
      .then((data) => setReports(data))
      .catch(console.error);
  }, [token]);

  // Contactberichten ophalen
  useEffect(() => {
    fetch("http://localhost:3000/api/admin/contact", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => res.json())
      .then((data) => setContacts(data))
      .catch(console.error);
  }, [token]);


  const isReports = tab === "reports";
  const items = isReports ? reports : contacts;

  return (
    <div className="admin-layout">
      <AdminSideNav />

      <main className="admin-content">
        <header className="reports-header">
  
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
            {items.map((item) => (
              <div
                key={item.id}
                className="report-row"
                onClick={() =>
                  navigate(
                    isReports
                      ? `/admin/reports/${item.id}`
                      : `/admin/contact/${item.id}`
                  )
                }
              >
                <div className="report-info">
                  <h3>{isReports ? item.set_title : item.subject}</h3>

                  {isReports ? (
                    <>
                      <p className="report-reason">
                        <strong>Reden:</strong> {item.reason}
                      </p>
                      <p className="report-meta">
                        Gerapporteerd door {item.reported_by}
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="report-meta">{item.email}</p>
                      <p className="report-meta">Status: {item.status}</p>
                    </>
                  )}
                </div>

                <div className="report-actions">
                  <span className="report-date">
                    {new Date(item.created_at).toLocaleDateString()}
                  </span>

                  <button
                    className="report-open"
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(
                        isReports
                          ? `/admin/reports/${item.id}`
                          : `/admin/contact/${item.id}`
                      );
                    }}
                  >
                    👁 Openen
                  </button>
                </div>
              </div>
            ))}

            {/*Vereenvoudigde empty state */}
            {items.length === 0 && (
              <div className="no-reports">
                {isReports
                  ? "Geen meldingen gevonden"
                  : "Geen contactberichten gevonden"}
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
