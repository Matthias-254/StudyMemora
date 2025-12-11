import "../styles/components/UserSidenav.css";

export default function UserSidenav() {
  return (
    <aside className="user-sidenav">
      <div className="user-sidenav-top">
        <div className="user-sidenav-logo">StudyMemora</div>

        <nav className="user-sidenav-menu">
          <a href="/dashboard" className="active">Dashboard</a>
          <a href="/sets">Mijn Sets</a>
          <a href="/community">Community</a>
          <a href="/saved-searches">Opgeslagen zoekopdrachten</a>
          <a href="/profile">Profiel</a>
        </nav>
      </div>

      <div className="user-sidenav-bottom">
        <div className="user-sidenav-user">
          <div className="user-avatar-circle" />
          <span>Naam</span>
        </div>

        <a href="/logout" className="user-sidenav-logout">
          <span className="logout-icon">→</span>
          <span>Uitloggen</span>
        </a>
      </div>
    </aside>
  );
}