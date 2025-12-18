import "../styles/components/UserSidenav.css";
import { NavLink, useNavigate } from "react-router-dom";

export default function AdminSideNav() {
  const navigate = useNavigate();

  return (
    <aside className="user-sidenav">
      {/* Top */}
      <div className="user-sidenav-top">
        <div
          className="user-sidenav-logo"
          onClick={() => navigate("/admin/dashboard")}
        >
          StudyMemora
        </div>

        <nav className="user-sidenav-menu">
          <NavLink to="/admin/dashboard">
            Dashboard
          </NavLink>

          <NavLink to="/admin/users">
            Gebruikers
          </NavLink>

          <NavLink to="/admin/reports">
            Meldingen
          </NavLink>

          <NavLink to="/admin/profile">
            Profiel
          </NavLink>
        </nav>
      </div>

      {/* Bottom */}
      <div className="user-sidenav-bottom">
        <div className="user-sidenav-user">
          <div className="user-avatar-circle">A</div>
          <span>Admin</span>
        </div>

        <button
          className="user-sidenav-logout"
          onClick={() => {
            localStorage.clear();
            navigate("/login");
          }}
        >
          <span>→</span>
          <span>Uitloggen</span>
        </button>
      </div>
    </aside>
  );
}
