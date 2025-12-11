import React from "react";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";

function Home() {
  return (
    <div style={{ minHeight: "100vh", backgroundColor: "white" }}>
      <Navbar />
      <div style={{ paddingTop: "100px", textAlign: "center" }}>
        <h1>Dit is de TestLayout-pagina</h1>
        <p>Hier kan je zien of Navbar en Footer correct werken.</p>
      </div>
      <Footer />
    </div>
  );
}

export default Home;