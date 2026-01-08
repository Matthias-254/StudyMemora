import express from "express";
import db from "../config/db.js";
import { authenticateJWT, requireAdmin } from "../routes/auth.js"; // middleware importeren

const router = express.Router();

/* 
  GET /api/admin/dashboard
  Admin dashboard data ophalen 
*/
router.get(
  "/dashboard",
  authenticateJWT,   // controleert of de gebruiker een geldig JWT token heeft (ingelogd)
  requireAdmin,      // controleert of de gebruiker admin rol heeft
  async (req, res) => {
    try {

      // totaal aantal gebruikers tellen
      const [[{ totalUsers }]] = await db.query(
        "SELECT COUNT(*) AS totalUsers FROM users"
      );

      // aantal admins tellen
      const [[{ adminCount }]] = await db.query(
        "SELECT COUNT(*) AS adminCount FROM users WHERE role = 'admin'"
      );

      // data terugsturen naar frontend
      res.json({
        users: {
          total: totalUsers,
          admins: adminCount,
        },
      });

    } catch (error) {
      console.error("Dashboard error:", error);
      res.status(500).json({ message: "Server error" });
    }
  }
);

/* 
  GET /api/admin/profile
  Admin kan zijn eigen profielinformatie ophalen 
*/
router.get(
  "/profile",
  authenticateJWT,   // moet ingelogd zijn
  requireAdmin,      // moet admin zijn
  async (req, res) => {
    try {

      // admin ID uit token halen
      const userId = req.user.id;

      // profielgegevens ophalen uit database
      const [rows] = await db.query(
        "SELECT id, name, email, role FROM users WHERE id = ?",
        [userId]
      );

      if (rows.length === 0) {
        return res.status(404).json({ message: "Gebruiker niet gevonden" });
      }

      // profiel teruggeven aan admin
      res.json(rows[0]);

    } catch (error) {
      console.error("Profile error:", error);
      res.status(500).json({ message: "Server error" });
    }
  }
);

export default router;
