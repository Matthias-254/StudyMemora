import React from "react";
import AdminSideNav from "../../components/AdminSideNav";
import "../../styles/pages/admin/Users.css";

export default function Users() {
  return (
    <div className="dashboard-layout">
      {/* sidebar */}
      <AdminSideNav />

      <main className="dashboard-main">
        {/* header */}
        <header className="users-header">
          <h1>Welkom terug Ibrahim</h1>
        </header>

        {/* filters */}
        <section className="users-filters">
          <input type="text" placeholder="Zoek op naam of e-mail..." />
          <select>
            <option>Alle</option>
            <option>Actief</option>
            <option>Geblokkeerd</option>
          </select>
        </section>
      </main>
    </div>
  );
}