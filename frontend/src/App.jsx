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
import FlashcardSetDetail from "./pages/general/FlashcardSetDetail.jsx";

/*User*/
import ProtectedUserRoute from "./components/ProtectedUserRoute";
import UserDashboard from "./pages/user/UserDashboard.jsx";
import MakeSet from "./pages/user/MakeSet.jsx";
import MySets from "./pages/user/MySets.jsx";
import UserProfile from "./pages/user/UserProfile.jsx";
import UpdateProfile from "./pages/user/UpdateProfile.jsx";
import MySetUpdate from "./pages/user/MySetUpdate";
import SavedSearches from "./pages/user/SavedSearches.jsx";
import AIGenerateSet from "./pages/user/AIGenerateSet.jsx";

/*Admin*/
import AdminDashboard from "./pages/admin/AdminDashboard.jsx";
import AdminUsers from "./pages/admin/Users.jsx";
import AdminProfile from "./pages/admin/AdminProfile.jsx";
import Reports from "./pages/admin/Reports.jsx";
import ReportsDetail from "./pages/admin/ReportsDetail.jsx";
import ContactDetail from "./pages/admin/ContactDetail.jsx";

/*🔐 Admin route beveiliging*/
import AdminRoute from "./components/AdminRoute.jsx";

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

            {/*Protected user routes */}
            <Route element={<ProtectedUserRoute />}>
            <Route path="/user/dashboard" element={<UserDashboard />} />
            <Route path="/user/makeset" element={<MakeSet />} />
            <Route path="/user/my-sets" element={<MySets />} />
            <Route path="/user/profile" element={<UserProfile />} />
            <Route path="/user/profile/edit" element={<UpdateProfile />} />
            <Route path="/user/sets/:id/edit" element={<MySetUpdate />} />
            <Route path="/saved-searches" element={<SavedSearches />} />
            <Route path="/user/ai-generate" element={<AIGenerateSet />} />
            </Route>

            {/*Admin beveiligt*/}
            <Route path="/admin/dashboard" element={
              <AdminRoute>
                <AdminDashboard />
              </AdminRoute>
            } />

            <Route path="/admin/users" element={
              <AdminRoute>
                <AdminUsers />
              </AdminRoute>
            } />

            <Route path="/admin/profile" element={
              <AdminRoute>
                <AdminProfile />
              </AdminRoute>
            } />

            <Route path="/admin/reports" element={
              <AdminRoute>
                <Reports />
              </AdminRoute>
            } />

            <Route path="/admin/reports/:id" element={
              <AdminRoute>
                <ReportsDetail />
              </AdminRoute>
            } />

            <Route path="/admin/contact/:id" element={
              <AdminRoute>
                <ContactDetail />
              </AdminRoute>
            } />

          </Routes>
        </main>
      </div>
    </Router>
  );
}
