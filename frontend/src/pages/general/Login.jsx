// Verstuur login request naar backend
const response = await fetch("http://localhost:3000/api/auth/login", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(form),
});

const data = await response.json();

if (!response.ok) {
  setError(data.error || "Inloggen mislukt.");
  setLoading(false);
  return;
}

//  Token bewaren zodat user ingelogd blijft
localStorage.setItem("token", data.token);

// (Optioneel) user info voor UI
localStorage.setItem("user", JSON.stringify(data.user));

//  Redirect op basis van rol
if (data.user.role === "admin") {
  navigate("/admin/dashboard");
} else {
  navigate("/user/dashboard");
}
