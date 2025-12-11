import "../styles/components/Footer.css";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-left">
        <h2>StudyMemora</h2>

        <p className="footer-contact">
          E-mailadres: support-studymemora@gmail.com
        </p>
        <p className="footer-contact">
          Telefoon: 047 77 66 550
        </p>
      </div>

      <div className="footer-bottom">
        © 2025 StudyMemora – Alle rechten voorbehouden.
      </div>
    </footer>
  );
}