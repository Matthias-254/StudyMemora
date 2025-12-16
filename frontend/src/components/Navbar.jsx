import { Link } from "react-router-dom";
import "../styles/components/Navbar.css";

export default function Navbar() {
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
          <li><Link to="/login">Inloggen</Link></li>
          <li><Link to="/signup" className="start-btn">Gratis Starten</Link></li>
        </ul>
      </div>
    </nav>
  );
}