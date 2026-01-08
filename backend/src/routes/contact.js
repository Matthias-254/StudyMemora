import express from "express";
import db from "../config/db.js";
import { authenticateJWT, requireAdmin } from "../routes/auth.js"; // middleware importeren

const router = express.Router();

/* Gebruiker verstuurt contactformulier */
router.post("/contact", async (req, res) => {
  const { subject, email, message } = req.body;

  // simpele validatie
  if (!subject?.trim() || !email?.trim() || !message?.trim()) {
    return res.status(400).json({ error: "Alle velden zijn verplicht." });
  }

  try {
    await db.query(
      `
      INSERT INTO contact_messages (subject, email, message)
      VALUES (?, ?, ?)
      `,
      [subject.trim(), email.trim(), message.trim()]
    );

    res.status(201).json({ ok: true });
  } catch (err) {
    console.error("POST /api/contact error:", err);
    res.status(500).json({ error: "Contactformulier opslaan mislukt." });
  }
});

/* Admin haalt contactberichten op */
router.get(
  "/admin/contact",
  authenticateJWT,        // controleert of token aanwezig is
  requireAdmin,           // controleert of gebruiker admin is
  async (req, res) => {
    try {
      const [rows] = await db.query(`
        SELECT id, subject, email, status, created_at
        FROM contact_messages
        ORDER BY 
          CASE status WHEN 'new' THEN 0 WHEN 'read' THEN 1 ELSE 2 END,
          created_at DESC
      `);

      res.json(rows);
    } catch (err) {
      console.error("GET /api/admin/contact error:", err);
      res.status(500).json({ error: "Kon contactberichten niet ophalen." });
    }
  }
);

/* Admin haalt één specifiek contactbericht */
router.get(
  "/admin/contact/:id",
  authenticateJWT,        // moet ingelogd zijn
  requireAdmin,           // moet admin zijn
  async (req, res) => {
    const { id } = req.params;

    try {
      const [rows] = await db.query(
        `
        SELECT id, subject, email, message, status, created_at
        FROM contact_messages
        WHERE id = ?
        `,
        [id]
      );

      if (rows.length === 0) {
        return res.status(404).json({ error: "Contactbericht niet gevonden." });
      }

      // markeer als gelezen wanneer admin bekijkt
      await db.query(
        `UPDATE contact_messages SET status = 'read' WHERE id = ? AND status = 'new'`,
        [id]
      );

      res.json(rows[0]);
    } catch (err) {
      console.error("GET /api/admin/contact/:id error:", err);
      res.status(500).json({ error: "Kon contactbericht niet ophalen." });
    }
  }
);

/* Admin markeert bericht als ongelezen */
router.patch(
  "/admin/contact/:id/unread",
  authenticateJWT,        // ingelogd
  requireAdmin,           // admin-only
  async (req, res) => {
    const { id } = req.params;

    try {
      const [result] = await db.query(
        `UPDATE contact_messages SET status = 'new' WHERE id = ?`,
        [id]
      );

      if (result.affectedRows === 0) {
        return res.status(404).json({ error: "Contactbericht niet gevonden." });
      }

      res.json({ ok: true });
    } catch (err) {
      console.error("PATCH unread error:", err);
      res.status(500).json({ error: "Kon status niet aanpassen." });
    }
  }
);

/* Admin verwijdert contactbericht */
router.delete(
  "/admin/contact/:id",
  authenticateJWT,        // ingelogd
  requireAdmin,           // admin-only
  async (req, res) => {
    const { id } = req.params;

    try {
      const [result] = await db.query(
        `DELETE FROM contact_messages WHERE id = ?`,
        [id]
      );

      if (result.affectedRows === 0) {
        return res.status(404).json({ error: "Contactbericht niet gevonden." });
      }

      res.json({ ok: true });
    } catch (err) {
      console.error("DELETE contact error:", err);
      res.status(500).json({ error: "Kon contactbericht niet verwijderen." });
    }
  }
);

export default router;
