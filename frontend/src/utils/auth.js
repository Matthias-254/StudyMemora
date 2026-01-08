import { jwtDecode } from "jwt-decode";


export function getUserFromToken() {
  const token = localStorage.getItem("token");
  if (!token) return null;

  try {
    return jwtDecode(token); // bevat id, email, role, etc
  } catch (err) {
    return null;
  }
}
