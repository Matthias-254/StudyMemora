import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import "../styles/components/Navbar.css";

export default function Navbar() {
  const navigate = useNavigate();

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
  );
}