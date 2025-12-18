import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import Home from "./pages/general/home.jsx";
import Community from "./pages/general/Community.jsx";
import AboutUs from "./pages/general/AboutUs.jsx";
import Contact from "./pages/general/Contact.jsx";
import Login from "./pages/general/Login.jsx";
import Signup from "./pages/general/Signup.jsx";
import Flashcard from "./pages/general/Flashcard.jsx";

import UserDashboard from "./pages/user/UserDashboard.jsx";
import MakeSet from "./pages/user/MakeSet.jsx";
import MySets from "./pages/user/MySets.jsx";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminUsers from "./pages/admin/Users";

export default function App() {
  return (
    <Router>
      <div className="app-root">
        <main style={{ minHeight: "80vh", backgroundColor: "white" }}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/community" element={<Community />} />
            <Route path="/about" element={<AboutUs />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/flashcardset/:setId" element={<Flashcard />} />

            <Route path="/user/dashboard" element={<UserDashboard />} />
            <Route path="/user/makeset" element={<MakeSet />} />
            <Route path="/user/my-sets" element={<MySets />} />
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/users" element={<AdminUsers />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}
