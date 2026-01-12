import { Navigate, Outlet } from "react-router-dom";

export default function ProtectedUserRoute() {
  const token = localStorage.getItem("token");

  // Niet ingelogd → altijd naar login
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  //Ingelogd → alle child routes mogen renderen
  return <Outlet />;
}
