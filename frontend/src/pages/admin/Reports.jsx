import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AdminSideNav from "../../components/AdminSideNav";
import "../../styles/pages/admin/Reports.css";

export default function AdminReports() {
  const [reports, setReports] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetch("http://localhost:3000/api/admin/reports")
      .then(res => res.json())
      .then(data => setReports(data))
      .catch(console.error);
  }, []);

  return (
    <div className="admin-layout">
      <AdminSideNav />

      <main className="admin-content">
        <header className="reports-header">
          <h1>Meldingen</h1>
          <p>Beheer gerapporteerde flashcard sets</p>
        </header>

        <section className="reports-card">
          <div className="reports-card-header">
            <h2>Meldingenlijst ({reports.length})</h2>
          </div>

          {reports.length === 0 && (
            <div className="no-reports">
              Geen meldingen gevonden
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
