import express from "express";
import db from "../config/db.js";

const router = express.Router();

/*Deze route wordt gebruikt wanneer een gebruiker het contactformulier verstuurt*/
router.post("/contact", async (req, res) => {
  // Gegevens uit de body halen
  const { subject, email, message } = req.body;

  // Simpele validatie: alle velden moeten ingevuld zijn
  if (!subject?.trim() || !email?.trim() || !message?.trim()) {
    return res.status(400).json({ error: "Alle velden zijn verplicht." });
  }

  try {
    // Bericht opslaan in de database
    await db.query(
      `
      INSERT INTO contact_messages (subject, email, message)
      VALUES (?, ?, ?)
      `,
      [
        subject.trim(),
        email.trim(),
        message.trim()
      ]
    );

    // Alles is gelukt
    res.status(201).json({ ok: true });
  } catch (err) {
    console.error("POST /api/contact error:", err);

    // Algemene foutmelding voor de frontend
    res.status(500).json({ error: "Contactformulier opslaan mislukt." });
  }
});

/*Haalt contactberichten op voor de admin (eerst nieuws) */
router.get("/admin/contact", async (req, res) => {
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
});

/*Haalt één specifiek contactbericht op*/
router.get("/admin/contact/:id", async (req, res) => {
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

    // Zodra de admin het bericht opent, markeren we het als gelezen
    await db.query(
      `UPDATE contact_messages SET status = 'read' WHERE id = ? AND status = 'new'`,
      [id]
    );

    res.json(rows[0]);
  } catch (err) {
    console.error("GET /api/admin/contact/:id error:", err);
    res.status(500).json({ error: "Kon contactbericht niet ophalen." });
  }
});

/*Admin - markeren als ongelezen */
router.patch("/admin/contact/:id/unread", async (req, res) => {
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
});

/*Admin – Verwijderen*/

router.delete("/admin/contact/:id", async (req, res) => {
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
});

export default router;
