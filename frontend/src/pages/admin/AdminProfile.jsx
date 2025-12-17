import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../../styles/pages/admin/AdminProfile.css";

export default function AdminProfile() {
  const navigate = useNavigate();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  // Haal user uit localStorage met error handling
  const getUser = () => {
    try {
      const userData = localStorage.getItem("user");
      return userData ? JSON.parse(userData) : null;
    } catch (error) {
      console.error("Error parsing user data:", error);
      return null;
    }
  };

  const user = getUser();

  const handleLogout = () => {
    setIsLoggingOut(true);
    setTimeout(() => {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      navigate("/login", { replace: true });
    }, 300);
  };

  if (!user) {
    return (
      <div className="admin-profile-page">
        <div className="admin-profile-header">
          <h1>Mijn profiel (Admin)</h1>
        </div>
        <div className="admin-profile-card">
          <p style={{ 
            color: "#d9534f", 
            textAlign: "center", 
            fontSize: "16px",
            margin: "20px 0"
          }}>
            Geen gebruiker gevonden. Gelieve opnieuw in te loggen.
          </p>
        </div>
      </div>
    );
  }

  // Haal de eerste letter van de naam of email als fallback
  const getInitial = () => {
    if (user.name && user.name.length > 0) {
      return user.name.charAt(0).toUpperCase();
    }
    if (user.email && user.email.length > 0) {
      return user.email.charAt(0).toUpperCase();
    }
    return "A";
  };

  return (
    <div className="admin-profile-page">
      <div className="admin-profile-header">
        <h1>Mijn profiel (Admin)</h1>
      </div>

      <div className="admin-profile-card">
        <div className="admin-profile-content">
          <div className="admin-avatar">
            {getInitial()}
          </div>

          <div className="admin-info">
            <div className="info-group">
              <span className="info-label">Naam</span>
              <span className="info-value">{user.name || "Niet beschikbaar"}</span>
            </div>
            
            <div className="info-group">
              <span className="info-label">E-mail</span>
              <span className="info-value">{user.email || "Niet beschikbaar"}</span>
            </div>
            
            <div className="info-group">
              <span className="info-label">Rol</span>
              <span className="info-value">
                <span className="role-badge">
                  {user.role ? user.role.toUpperCase() : "ADMIN"}
                </span>
              </span>
            </div>
          </div>
        </div>

        <div className="logout-container">
          <button 
            className="logout-btn" 
            onClick={handleLogout}
            disabled={isLoggingOut}
          >
            {isLoggingOut ? "Bezig met uitloggen..." : "Uitloggen"}
          </button>
        </div>
      </div>
    </div>
  );
}