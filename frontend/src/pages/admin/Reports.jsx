import { useNavigate } from "react-router-dom";
import AdminSideNav from "../../components/AdminSideNav";
import "../../styles/pages/admin/Reports.css";

export default function AdminReports() {
  const navigate = useNavigate();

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
            <h2>Meldingenlijst (0)</h2>
          </div>

          <div className="no-reports">
            Geen meldingen gevonden
          </div>
        </section>
      </main>
    </div>
  );
}
