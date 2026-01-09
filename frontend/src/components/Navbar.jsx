import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import "../styles/components/Navbar.css";

export default function Navbar() {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);

  const [isLoggedIn, setIsLoggedIn] = useState(() => {
    return Boolean(localStorage.getItem("token"));
  });

  useEffect(() => {
    const updateAuth = () => {
      setIsLoggedIn(Boolean(localStorage.getItem("token")));
    };

    window.addEventListener("storage", updateAuth);
    window.addEventListener("auth-changed", updateAuth);

    return () => {
      window.removeEventListener("storage", updateAuth);
      window.removeEventListener("auth-changed", updateAuth);
    };
  }, []);

  // Sluit drawer met ESC
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  function handleLogout() {
    localStorage.removeItem("token");
    window.dispatchEvent(new Event("auth-changed"));
    navigate("/");
    setIsOpen(false);
  }

  const handleNav = (path) => {
    navigate(path);
    setIsOpen(false);
  };

  return (
    <>
      {/* Hamburger button (alleen zichtbaar op mobiel via CSS) */}
      <button
        className={`navbar-hamburger ${isOpen ? "open" : ""}`}
        onClick={() => setIsOpen(!isOpen)}
        aria-label={isOpen ? "Sluit menu" : "Open menu"}
        aria-controls="navbar-mobile-menu"
        aria-expanded={isOpen}
        type="button"
      >
        <span />
        <span />
        <span />
      </button>

      {/* Overlay (klik om te sluiten) */}
      <div
        className={`navbar-overlay ${isOpen ? "open" : ""}`}
        onClick={() => setIsOpen(false)}
      />

      {/* Mobile drawer menu */}
      <aside
        id="navbar-mobile-menu"
        className={`navbar-drawer ${isOpen ? "open" : ""}`}
      >
        <div className="navbar-drawer-top">
          <div
            className="navbar-drawer-logo"
            onClick={() => handleNav("/")}
          >
            StudyMemora
          </div>

          <nav className="navbar-drawer-menu">
            <Link to="/" onClick={() => setIsOpen(false)}>Home</Link>

            {isLoggedIn && (
              <Link
                to="/user/dashboard"
                onClick={() => setIsOpen(false)}
              >
                Dashboard
              </Link>
            )}

            <Link to="/community" onClick={() => setIsOpen(false)}>Community</Link>
            <Link to="/about" onClick={() => setIsOpen(false)}>Over Ons</Link>
            <Link to="/contact" onClick={() => setIsOpen(false)}>Contact</Link>


            {!isLoggedIn ? (
              <>
                <Link to="/login" onClick={() => setIsOpen(false)}>Inloggen</Link>
                <Link to="/signup" className="navbar-drawer-start-btn" onClick={() => setIsOpen(false)}>
                  Gratis Starten
                </Link>
              </>
            ) : (
              <>
                <Link to="/user/profile" onClick={() => setIsOpen(false)}>Profiel</Link>
              </>
            )}
          </nav>
        </div>

        {isLoggedIn && (
          <div className="navbar-drawer-bottom">
            <button
              type="button"
              onClick={handleLogout}
              className="navbar-drawer-logout"
            >
              <span className="logout-icon">→</span>
              <span className="logout-text">Uitloggen</span>
            </button>
          </div>
        )}
      </aside>

      {/* Desktop navbar */}
      <nav className="navbar">
        <div className="navbar-container">
          <Link to="/" className="navbar-logo">
            StudyMemora
          </Link>

          <ul className="navbar-links">
            {isLoggedIn && (
              <li>
                <Link to="/user/dashboard">Dashboard</Link>
              </li>
            )}
            <li><Link to="/">Home</Link></li>
            <li><Link to="/community">Community</Link></li>
            <li><Link to="/about">Over Ons</Link></li>
            <li><Link to="/contact">Contact</Link></li>


            {!isLoggedIn ? (
              <>
                <li><Link to="/login">Inloggen</Link></li>
                <li>
                  <Link to="/signup" className="start-btn">
                    Gratis Starten
                  </Link>
                </li>
              </>
            ) : (
              <>
                <li><Link to="/user/profile">Profiel</Link></li>
                <li>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="navbar-logout"
                  >
                    Uitloggen
                  </button>
                </li>
              </>
            )}
          </ul>
        </div>
      </nav>
    </>
  );
}
