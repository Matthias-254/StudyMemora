import express from "express";
import db from "../config/db.js";
import auth from "../middleware/auth.js";

const router = express.Router();

/**
 * GET /api/admin/dashboard
 */
router.get("/dashboard", auth, async (req, res) => {
  try {
    const [[{ totalUsers }]] = await db.query(
      "SELECT COUNT(*) AS totalUsers FROM users"
    );

    const [[{ adminCount }]] = await db.query(
      "SELECT COUNT(*) AS adminCount FROM users WHERE role = 'admin'"
    );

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
});

/**
 * GET /api/admin/profile
 */
router.get("/profile", auth, async (req, res) => {
  try {
    const userId = req.user.id;

    const [rows] = await db.query(
      "SELECT id, name, email, role FROM users WHERE id = ?",
      [userId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "Gebruiker niet gevonden" });
    }

    res.json(rows[0]);
  } catch (error) {
    console.error("Profile error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

export default router;
