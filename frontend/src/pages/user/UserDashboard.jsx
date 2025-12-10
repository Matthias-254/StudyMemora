import React from "react";
import UserSideNav from "../../components/UserSideNav";
import "../styles/pages/UserDashboard.css";

function UserDashboard() {
  return (
    <div className="dashboard-layout">
      <UserSideNav active="dashboard" username="Ibrahim" />

      <main className="dashboard-main">
        <h1>User Dashboard</h1>
        <p>Hier komt later alle inhoud.</p>
      </main>
    </div>
  );
}

export default UserDashboard;