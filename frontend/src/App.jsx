import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import Home from "./pages/general/home.jsx";
import Login from "./pages/general/Login.jsx";
import Signup from "./pages/general/Signup.jsx";
import Community from "./pages/general/Community.jsx";

export default function App() {
  return (
    <Router>
      <div className="app-root">
        <main style={{ minHeight: "80vh", backgroundColor: "white" }}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/community" element={<Community />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}
