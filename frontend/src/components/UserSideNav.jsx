import "../styles/components/UserSidenav.css";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";

export default function UserSideNav({ active, username }) {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);

  const handleNav = (e, path) => {
    e.preventDefault(); // voorkomt page reload
    navigate(path);     // SPA navigatie
    setIsOpen(false);   // sluit menu op mobiel na klik
  };

  const handleLogout = (e) => {
    e.preventDefault();
    localStorage.removeItem("token");
    navigate("/login");
    setIsOpen(false);
  };

  // Sluit drawer met ESC
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <>
      {/* Hamburger button (alleen zichtbaar op mobiel via CSS) */}
      <button
        className={`user-sidenav-hamburger ${isOpen ? "open" : ""}`}
        onClick={() => setIsOpen(!isOpen)}
        aria-label={isOpen ? "Sluit menu" : "Open menu"}
        aria-controls="user-sidenav"
        aria-expanded={isOpen}
        type="button"
      >
        <span />
        <span />
        <span />
      </button>


      {/* Overlay (klik om te sluiten) */}
      <div
        className={`user-sidenav-overlay ${isOpen ? "open" : ""}`}
        onClick={() => setIsOpen(false)}
      />

      <aside
        id="user-sidenav"
        className={`user-sidenav ${isOpen ? "open" : ""}`}
      >
        {/* Bovenkant */}
        <div className="user-sidenav-top">
          <div
            className="user-sidenav-logo"
            onClick={() => {
              navigate("/");
              setIsOpen(false);
            }}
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
          <a
            href="/logout"
            className="user-sidenav-logout"
            onClick={handleLogout}
          >
            <span className="logout-icon">→</span>
            <span className="logout-text">Uitloggen</span>
          </a>
        </div>
      </aside>
    </>
  );
}