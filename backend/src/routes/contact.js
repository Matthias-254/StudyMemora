import express from "express";

import db from "../config/db.js";

const router = express.Router();

// iemand verstuurt contactform deze route aangesproken //
router.post("/contact", async (req, res) => {
  // We halen de waarden uit de request body
  const { subject, email, message } = req.body;

  if (!subject?.trim() || !email?.trim() || !message?.trim()) {
    // 1 van velden weg = 400 (Bad Request)
    return res.status(400).json({ error: "Alle velden zijn verplicht." });
  }

  try {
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

    // success response terug als alles goe
    res.status(201).json({ ok: true });
  } catch (err) {
    console.error("POST /api/contact error:", err);

    // 500 (Internal Server Error) naar de frontend
    res.status(500).json({ error: "Contactformulier opslaan mislukt." });
  }
});

/**
 * GET /api/admin/contact
 * Returns all contact messages (new first)
 */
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

/**
 * GET /api/admin/contact/:id
 * Returns 1 contact message
 */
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

    // markeer automatisch als read wanneer admin opent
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

/**
 * PATCH /api/admin/contact/:id/unread
 * Mark contact message as unread
 */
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

/**
 * DELETE /api/admin/contact/:id
 * Delete contact message
 */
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

/**
 * POST /api/admin/contact/:id/reply
 * Reply to contact message (logged only)
 */
router.post("/admin/contact/:id/reply", async (req, res) => {
  const { id } = req.params;
  const { reply } = req.body;

  if (!reply?.trim()) {
    return res.status(400).json({ error: "Reply mag niet leeg zijn." });
  }

  try {
    const [rows] = await db.query(
      `SELECT email FROM contact_messages WHERE id = ?`,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: "Contactbericht niet gevonden." });
    }

    console.log("📧 REPLY SENT TO:", rows[0].email);
    console.log("💬 MESSAGE:", reply);

    res.json({ ok: true });
  } catch (err) {
    console.error("POST reply error:", err);
    res.status(500).json({ error: "Reply mislukt." });
  }
});

export default router;
