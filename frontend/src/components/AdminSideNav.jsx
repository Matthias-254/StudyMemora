import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import "../styles/components/AdminSideNav.css";

export default function AdminSideNav() {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);

  const toggleSidebar = () => setIsOpen(!isOpen);
  const closeSidebar = () => setIsOpen(false);

  return (
    <>
      {/* Hamburger button - visible on mobile */}
      <button className="admin-hamburger" onClick={toggleSidebar}>
        ☰
      </button>

      {/* Overlay - visible when sidebar is open on mobile */}
      {isOpen && <div className="admin-overlay" onClick={closeSidebar} />}

      {/* Sidebar */}
      <aside className={`admin-sidenav ${isOpen ? "open" : ""}`}>
        {/* Header */}
        <div className="admin-sidenav-header">
          <h1
            className="admin-logo"
            onClick={() => {
              navigate("/admin/dashboard");
              closeSidebar();
            }}
            style={{ cursor: "pointer" }}
          >
            StudyMemora
          </h1>
          
        </div>

        {/* Menu */}
        <ul className="admin-menu">
          <li>
            <NavLink
              to="/admin/dashboard"
              className={({ isActive }) =>
                `admin-menu-item ${isActive ? "active" : ""}`
              }
              onClick={closeSidebar}
            >
              Dashboard
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/admin/users"
              className={({ isActive }) =>
                `admin-menu-item ${isActive ? "active" : ""}`
              }
              onClick={closeSidebar}
            >
              Gebruikers
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/admin/reports"
              className={({ isActive }) =>
                `admin-menu-item ${isActive ? "active" : ""}`
              }
              onClick={closeSidebar}
            >
              Meldingen
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/admin/profile"
              className={({ isActive }) =>
                `admin-menu-item ${isActive ? "active" : ""}`
              }
              onClick={closeSidebar}
            >
              Profiel
            </NavLink>
          </li>
        </ul>

        {/* Footer */}
        <div className="admin-sidenav-footer">
          
          <button
            className="admin-logout-btn"
            onClick={() => {
              localStorage.clear();
              navigate("/login");
            }}
          >
            <span>→</span>
            <span>Uitloggen</span>
          </button>
        </div>
      </aside>
    </>
  );
}
