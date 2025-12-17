import React from "react";
import AdminSideNav from "../../components/AdminSideNav";
import "../../styles/pages/admin/AdminDashboard.css";

export default function AdminDashboard() {
  return (
    <div className="dashboard-layout">
      <AdminSideNav />

      <main className="dashboard-main">
        <header className="dashboard-header">
          <h1>Welkom terug, Ibrahim</h1>
          <p>Overzicht van het admin panel</p>
        </header>
      </main>
    </div>
  );
}
