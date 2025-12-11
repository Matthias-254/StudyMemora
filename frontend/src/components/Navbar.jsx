
import "../styles/components/Navbar.css";

export default function Navbar() {
  return (
    <nav className="navbar">
      <div className="navbar-container">
        <div className="navbar-logo">StudyMemora</div>

        <ul className="navbar-links">
          <li><a href="/">Home</a></li>
          <li><a href="/community">Community</a></li>
          <li><a href="/about">Over Ons</a></li>
          <li><a href="/contact">Contact</a></li>
          <li><a href="/login">Inloggen</a></li>
          <li><a href="/signup" className="start-btn">Gratis Starten</a></li>
        </ul>
      </div>
    </nav>
  );
}
