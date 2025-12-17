import React, { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import "../styles/components/AdminSideNav.css";

const AdminSideNav = () => {
    const navigate = useNavigate();
    const [open, setOpen] = useState(false);

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
    };

    return (
        <>
            <button className="admin-hamburger" onClick={() => setOpen(true)}>
                ☰
            </button>

            {open && (
                <div
                    className="admin-overlay"
                    onClick={() => setOpen(false)}
                />
            )}

            <nav className={`admin-sidenav ${open ? "open" : ""}`}>
                ...
            </nav>
        </>
    );
};

export default AdminSideNav;
