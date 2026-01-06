import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import AdminSideNav from "../../components/AdminSideNav";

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
        if (!res.ok) throw new Error(await res.text());
        return res.json();
      })
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [id]);

  return (
    <div className="admin-layout">
      <AdminSideNav />
      <main className="admin-content">
        <button className="back-link" onClick={() => navigate("/admin/reports")}>
          ← Terug
        </button>

        {loading && <div className="no-reports">Laden...</div>}
        {error && <div className="no-reports">Fout: {error}</div>}

        {data && (
          <div className="reports-card">
            <h2>{data.subject}</h2>
            <p className="report-meta">{data.email}</p>
            <p className="report-meta">Status: {data.status}</p>
            <p className="report-meta">
              {new Date(data.created_at).toLocaleString()}
            </p>

            <div style={{ marginTop: 16, whiteSpace: "pre-wrap" }}>
              {data.message}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
