import "../styles/components/UserSidenav.css";
import { useNavigate } from "react-router-dom";

export default function UserSideNav({ active, username }) {
  const navigate = useNavigate();

  const handleNav = (e, path) => {
    e.preventDefault();      // voorkomt page reload
    navigate(path);          // SPA navigatie
  };

  const handleLogout = (e) => {
    e.preventDefault();
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <aside className="user-sidenav">
      {/* Bovenkant */}
      <div className="user-sidenav-top">
        <div
          className="user-sidenav-logo"
          onClick={() => navigate("/")}
        >
          StudyMemora
        </div>

        <nav className="user-sidenav-menu">
          <a
            href="/user/dashboard"
            className={active === "dashboard" ? "active" : ""}
            onClick={(e) => handleNav(e, "/user/dashboard")}
          >
            Dashboard
          </a>

          <a
            href="/user/my-sets"
            className={active === "my-sets" ? "active" : ""}
            onClick={(e) => handleNav(e, "/user/my-sets")}
          >
            Mijn Sets
          </a>

          <a
            href="/community"
            className={active === "community" ? "active" : ""}
            onClick={(e) => handleNav(e, "/community")}
          >
            Community
          </a>

          <a
            href="/saved-searches"
            className={active === "saved-searches" ? "active" : ""}
            onClick={(e) => handleNav(e, "/saved-searches")}
          >
            Opgeslagen zoekopdrachten
          </a>

          <a
            href="/user/profile"
            className={active === "profile" ? "active" : ""}
            onClick={(e) => handleNav(e, "/user/profile")}
          >
            Profiel
          </a>
        </nav>
      </div>

      {/* Onderkant */}
      <div className="user-sidenav-bottom">
        <div className="user-sidenav-user">
          <div className="user-avatar-circle">
            {username?.charAt(0).toUpperCase()}
          </div>
          <span>{username}</span>
        </div>

        <a
          href="/logout"
          className="user-sidenav-logout"
          onClick={handleLogout}
        >
          <span className="logout-icon">→</span>
          <span className="logout-icon">Uitloggen</span>
        </a>
      </div>
    </aside>
  );
}
