import express from "express";
import bcrypt from "bcrypt";
import db from "../config/db.js";
import auth from "../middleware/auth.js";

const router = express.Router();

/**
 * PUT /api/change-password
 */
router.put("/", auth, async (req, res) => {
  try {
    const userId = req.user.id;
    const { currentPassword, newPassword, confirmPassword } = req.body;

    // 1. Validatie: alles ingevuld?
    if (!currentPassword || !newPassword || !confirmPassword) {
      return res.status(400).json({
        message: "Alle velden zijn verplicht"
      });
    }

    // 2. Nieuw wachtwoord = bevestiging?
    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        message: "Nieuwe wachtwoorden komen niet overeen"
      });
    }

    // 3. Extra beveiliging: minimum lengte
    if (newPassword.length < 8) {
      return res.status(400).json({
        message: "Wachtwoord moet minstens 8 tekens bevatten"
      });
    }

    // 4. Haal huidige hash op
    const [rows] = await db.query(
      "SELECT password_hash FROM users WHERE id = ?",
      [userId]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        message: "Gebruiker niet gevonden"
      });
    }

    // 5. Huidig wachtwoord controleren
    const isMatch = await bcrypt.compare(
      currentPassword,
      rows[0].password_hash
    );

    if (!isMatch) {
      return res.status(401).json({
        message: "Huidig wachtwoord is fout"
      });
    }

    // 6. Nieuw wachtwoord hashen
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // 7. Update in database
    await db.query(
      "UPDATE users SET password_hash = ? WHERE id = ?",
      [hashedPassword, userId]
    );

    res.json({
      message: "Wachtwoord succesvol gewijzigd"
    });

  } catch (error) {
    console.error("Change password error:", error);
    res.status(500).json({
      message: "Server error"
    });
  }
});

export default router;
