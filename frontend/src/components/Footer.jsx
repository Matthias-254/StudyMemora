import "../styles/components/Footer.css";

/**
 * Algemene footercomponent die onderaan elke pagina wordt weergegeven
 * - Bevat branding en slogan
 * - Social media iconen
 * - Contactgegevens
 * - Copyright informatie
 */
export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-container">

        <div className="footer-left">
          <h3>StudyMemora</h3>
          <p>Studeer slimmer, niet harder.</p>
          <p>De moderne manier om te leren en te onthouden.</p>

          <div className="footer-icons">
            <a href="#"><i className="fab fa-instagram"></i></a>
            <a href="#"><i className="fab fa-facebook"></i></a>
            <a href="#"><i className="fab fa-linkedin"></i></a>
            <a href="#"><i className="fab fa-x-twitter"></i></a>
          </div>
        </div>

      
        <div className="footer-right">
          <h4>Contact</h4>
          <p>Email: support-studymemora@gmail.com</p>
          <p>GSM: 047 77 66 550</p>
        </div>

      </div>

      
      <div className="footer-bottom">
        © 2025 StudyMemora — Alle rechten voorbehouden.
      </div>
    </footer>
  );
}