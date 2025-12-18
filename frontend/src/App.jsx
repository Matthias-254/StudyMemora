import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

/*Publieke pagina's*/
import Home from "./pages/general/home.jsx";
import Community from "./pages/general/Community.jsx";
import AboutUs from "./pages/general/AboutUs.jsx";
import Contact from "./pages/general/Contact.jsx";
import Login from "./pages/general/Login.jsx";
import Signup from "./pages/general/Signup.jsx";
import Flashcard from "./pages/general/Flashcard.jsx";

/*User*/
import UserDashboard from "./pages/user/UserDashboard.jsx";
import MakeSet from "./pages/user/MakeSet.jsx";
import MySets from "./pages/user/MySets.jsx";

/*Admin*/
import AdminDashboard from "./pages/admin/AdminDashboard.jsx";
import AdminUsers from "./pages/admin/Users.jsx";
import AdminProfile from "./pages/admin/AdminProfile.jsx";
import AdminReports from "./pages/admin/Reports.jsx";
import AdminReportDetail from "./pages/admin/ReportsDetail.jsx";


export default function App() {
  return (
    <Router>
      <div className="app-root">
        <main style={{ minHeight: "100vh", backgroundColor: "#f7f9fc" }}>
          <Routes>
            {/*Publiek*/}
            <Route path="/" element={<Home />} />
            <Route path="/community" element={<Community />} />
            <Route path="/about" element={<AboutUs />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/flashcardset/:setId" element={<Flashcard />} />

            {/*User*/}
            <Route path="/user/dashboard" element={<UserDashboard />} />
            <Route path="/user/makeset" element={<MakeSet />} />
            <Route path="/user/my-sets" element={<MySets />} />

            {/*Admin*/}
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
            <Route path="/admin/users" element={<AdminUsers />} />
            <Route path="/admin/profile" element={<AdminProfile />} />
            <Route path="/admin/reports" element={<AdminReports />} />
            <Route path="/admin/reports/:id" element={<AdminReportDetail />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}
