import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import "../styles/components/AdminSideNav.css";

const AdminSideNav = () => {
    const navigate = useNavigate();

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
    };

    return (
        <nav className="admin-sidenav">
            ...
            <button className="admin-logout-btn" onClick={handleLogout}>
                Uitloggen
            </button>
        </nav>
    );
};

export default AdminSideNav;
