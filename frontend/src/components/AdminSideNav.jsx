import React from "react";
import { NavLink } from "react-router-dom";
import "../styles/components/AdminSideNav.css";

const AdminSideNav = () => {
    return (
        <nav className="admin-sidenav">
            <div className="admin-sidenav-header">
                <h1 className="admin-logo">StudyMemora</h1>
                <span className="admin-badge">Admin panel</span>
            </div>

            <ul className="admin-menu">
                <li>
                    <NavLink to="/admin/dashboard" className="admin-menu-item">
                        Dashboard
                    </NavLink>
                </li>
                <li>
                    <NavLink to="/admin/users" className="admin-menu-item">
                        Gebruikers
                    </NavLink>
                </li>
                <li>
                    <NavLink to="/admin/reports" className="admin-menu-item">
                        Rapportering
                    </NavLink>
                </li>
            </ul>
        </nav>
    );
};

export default AdminSideNav;
