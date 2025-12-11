import React from "react";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Home from "./pages/general/home.jsx";

export default function App() {
  return (
    <div style={{
      minHeight: "100vh",
      display: "flex",
      flexDirection: "column",
      backgroundColor: "white"
    }}>
      
      <Navbar />

      <div style={{ flex: 1 }}>
        <Home />
      </div>

      <Footer />
    </div>
  );
}
