// src/components/Footer.jsx
import "../styles/components/Footer.css";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-container">

        {/* Kolom 1 – Logo + uitleg */}
        <div className="footer-left">
          <h3>StudyMemora</h3>
          <p>E-mailadres: support-studymemora@gmail.com</p>
          <p>Telefoon: 047 77 66 550</p>
        </div>

        {/* Kolom 2 – NAV LINKS HORIZONTAAL */}
        <div className="footer-middle">
          <ul className="footer-nav">
            <li><a href="/">Home</a></li>
            <li><a href="/">Community</a></li>
            <li><a href="/">Over Ons</a></li>
            <li><a href="/">Contact</a></li>
            <li><a href="/login">Inloggen</a></li>
            <li><a href="/signup">Gratis Starten</a></li>
          </ul>
        </div>

        {/* Kolom 3 – Social icons */}
        <div className="footer-right">
          <div className="footer-icons">
            <a href="#"><i className="fa-brands fa-instagram"></i></a>
            <a href="#"><i className="fa-brands fa-facebook"></i></a>
            <a href="#"><i className="fa-brands fa-linkedin"></i></a>
            <a href="#"><i className="fa-solid fa-x"></i></a>
          </div>
        </div>

      </div>

      <div className="footer-bottom">
        © 2025 StudyMemora – Alle rechten voorbehouden.
      </div>
    </footer>
  );
}
