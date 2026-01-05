import "../styles/components/UserSidenav.css";
import { useNavigate } from "react-router-dom";

export default function UserSidenav({ active = "dashboard" }) {
  const navigate = useNavigate();

  return (
    <aside className="user-sidenav">
      <div className="user-sidenav-top">
        <div className="user-sidenav-logo" onClick={() => navigate("/")} role="button" tabIndex={0} onKeyDown={(e) => e.key === "Enter" && navigate("/")}>
          StudyMemora
        </div>

        <nav className="user-sidenav-menu">
          <a href="/user/dashboard" className={active === "dashboard" ? "active" : ""}>Dashboard</a>
          <a href="/user/my-sets" className={active === "my-sets" ? "active" : ""}>Mijn Sets</a>
          <a href="/community" className={active === "community" ? "active" : ""}>Community</a>
          <a href="/saved-searches" className={active === "saved-searches" ? "active" : ""}>Opgeslagen zoekopdrachten</a>
          <a href="/profile" className={active === "profile" ? "active" : ""}>Profiel</a>
        </nav>
      </div>

      <div className="user-sidenav-bottom">
        <div className="user-sidenav-user">
          <div className="user-avatar-circle" />
          <span>Naam</span>
        </div>

        <a href="/logout" className="user-sidenav-logout">
          <span className="logout-icon">→</span>
          <span>Uitloggen</span>
        </a>
      </div>
    </aside>
  );
}