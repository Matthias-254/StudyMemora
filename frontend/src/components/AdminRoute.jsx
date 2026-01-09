import { Navigate } from "react-router-dom";
import { getUserFromToken } from "../utils/auth";
/**
 * Beschermde route die controleert:
 * 1. Of de gebruiker is ingelogd
 * 2. Of de gebruiker de rol "admin" heeft
 * Alleen admins krijgen toegang tot de child componenten
 */
export default function AdminRoute({ children }) {
  const user = getUserFromToken();

  if (!user) return <Navigate to="/login" />;

  if (user.role !== "admin") return <Navigate to="/" />;

  return children;
}
