import React from "react";
import "../styles/components/UserSideNav.css";

const menuItems = [
  { key: "dashboard", label: "Dashboard" },
  { key: "sets", label: "Mijn Sets" },
  { key: "community", label: "Community" },
  { key: "saved-searches", label: "Opgeslagen zoekopdrachten" },
  { key: "profile", label: "Profiel" },
];

function UserSideNav({ active = "dashboard", username = "Ibrahim" }) {
  return (
    <aside className="user-sidenav">
      <div>
        <div className="user-sidenav__status">ingelogd</div>

        <div className="user-sidenav__brand">StudyMemora</div>

        <nav className="user-sidenav__nav">
          {menuItems.map((item) => (
            <button
              key={item.key}
              className={
                "user-sidenav__item" +
                (active === item.key ? " user-sidenav__item--active" : "")
              }
            >
              {item.label}
            </button>
          ))}
        </nav>
      </div>

      <div className="user-sidenav__bottom">
        <div className="user-sidenav__user">
          <span className="user-sidenav__avatar">👤</span>
          <span>{username}</span>
        </div>

        <button className="user-sidenav__logout">
          <span>→</span>
          <span>Uitloggen</span>
        </button>
      </div>
    </aside>
  );
}

export default UserSideNav;
