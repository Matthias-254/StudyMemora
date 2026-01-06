import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import "../styles/components/Navbar.css";

export default function Navbar() {
  const navigate = useNavigate();

  // We lezen token uit localStorage
  const [isLoggedIn, setIsLoggedIn] = useState(() => {
    return Boolean(localStorage.getItem("token"));
  });

  // Luister naar storage changes (werkt ook tussen tabs)
  useEffect(() => {
    const onStorage = () => {
      setIsLoggedIn(Boolean(localStorage.getItem("token")));
    };
    window.addEventListener("storage", onStorage);

    // Handig: ook custom event zodat het in dezelfde tab meteen werkt
    window.addEventListener("auth-changed", onStorage);

    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("auth-changed", onStorage);
    };
  }, []);

  function handleLogout() {
    localStorage.removeItem("token");
    window.dispatchEvent(new Event("auth-changed"));
    navigate("/");
  }

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo">
          StudyMemora
        </Link>

        <ul className="navbar-links">
          <li><Link to="/">Home</Link></li>
          <li><Link to="/community">Community</Link></li>
          <li><Link to="/about">Over Ons</Link></li>
          <li><Link to="/contact">Contact</Link></li>

          {!isLoggedIn ? (
            <>
              <li><Link to="/login">Inloggen</Link></li>
              <li><Link to="/signup" className="start-btn">Gratis Starten</Link></li>
            </>
          ) : (
            <>
              <li><Link to="/user/profile">Profiel</Link></li>
              <li>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="navbar-logout-btn"
                  style={{
                    background: "transparent",
                    border: "none",
                    cursor: "pointer",
                    padding: 0,
                    font: "inherit",
                  }}
                >
                  Uitloggen
                </button>
              </li>
            </>
          )}
        </ul>
      </div>
    </nav>
  );
}
