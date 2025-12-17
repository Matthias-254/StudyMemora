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
      </main>
    </div>
  );
}
