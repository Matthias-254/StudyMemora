import express from "express";  
import db from "../config/db.js";
import { authenticateJWT, requireAdmin } from "../routes/auth.js"; // middleware voor authenticatie & admin check

const router = express.Router();

// GET alle open reports (admin)
router.get("/admin/reports", authenticateJWT, requireAdmin, async (req, res) => {
  try {
    // Query haalt info van reports + gekoppelde flashcard set + reporter
    const [rows] = await db.query(`
      SELECT
        r.id,
        f.title AS set_title,
        r.message AS reason,
        u.name AS reported_by,
        r.status,
        r.created_at
      FROM reports r
      JOIN flashcard_sets f ON r.set_id = f.id
      JOIN users u ON r.reporter_id = u.id
      WHERE r.status = 'open'
      ORDER BY r.created_at DESC
    `);

    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch reports" });
  }
});

// GET details van één report (admin)
router.get("/admin/reports/:id", authenticateJWT, requireAdmin, async (req, res) => {
  const { id } = req.params;

  try {
    // Query haalt specifieke report + gekoppelde gegevens op
    const [rows] = await db.query(`
      SELECT
        r.id,
        r.set_id,
        r.reporter_id,
        f.title AS set_title,
        r.message AS reason,
        u.name AS reported_by,
        r.status,
        r.created_at
      FROM reports r
      JOIN flashcard_sets f ON r.set_id = f.id
      JOIN users u ON r.reporter_id = u.id
      WHERE r.id = ?
    `, [id]);

    if (rows.length === 0) {
      return res.status(404).json({ error: "Melding niet gevonden" });
    }

    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch report detail" });
  }
});

// GET eerste 6 flashcards van de gerapporteerde set (admin)
router.get("/admin/reports/:id/flashcards", authenticateJWT, requireAdmin, async (req, res) => {
  const { id } = req.params;

  try {
    // Eerst set_id ophalen
    const [reportRows] = await db.query(
      `SELECT set_id FROM reports WHERE id = ?`,
      [id]
    );

    if (reportRows.length === 0) {
      return res.status(404).json({ error: "Melding niet gevonden" });
    }

    const setId = reportRows[0].set_id;

    // Dan flashcards ophalen
    const [cards] = await db.query(`
      SELECT id, question, answer
      FROM flashcards
      WHERE set_id = ?
      ORDER BY id ASC
      LIMIT 6
    `, [setId]);

    res.json(cards);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch flashcards" });
  }
});

// PATCH sluit report zonder actie (admin)
router.patch("/admin/reports/:id/close", authenticateJWT, requireAdmin, async (req, res) => {
  const { id } = req.params;

  try {
    // Status wijzigen naar dismissed
    const [result] = await db.query(`
      UPDATE reports
      SET status = 'dismissed',
          handled_at = NOW()
      WHERE id = ?
    `, [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Melding niet gevonden" });
    }

    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to close report" });
  }
});

// PATCH verbergt de set + markeert report als resolved (admin)
router.patch("/admin/reports/:id/hide-set", authenticateJWT, requireAdmin, async (req, res) => {
  const { id } = req.params;

  try {
    // Eerst set_id ophalen
    const [rows] = await db.query(`SELECT set_id FROM reports WHERE id = ?`, [id]);
    if (rows.length === 0) return res.status(404).json({ error: "Melding niet gevonden" });

    const setId = rows[0].set_id;

    // Set verbergen + report afronden
    await db.query(`UPDATE flashcard_sets SET is_hidden = 1 WHERE id = ?`, [setId]);
    await db.query(`UPDATE reports SET status = 'resolved', handled_at = NOW() WHERE id = ?`, [id]);

    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to hide set" });
  }
});

// PATCH verwijdert set + markeert report als resolved (admin)
router.patch("/admin/reports/:id/delete-set", authenticateJWT, requireAdmin, async (req, res) => {
  const { id } = req.params;

  try {
    // Eerst set_id ophalen
    const [rows] = await db.query(`SELECT set_id FROM reports WHERE id = ?`, [id]);
    if (rows.length === 0) return res.status(404).json({ error: "Melding niet gevonden" });

    const setId = rows[0].set_id;

    // Set soft-deleten + report afronden
    await db.query(`UPDATE flashcard_sets SET is_deleted = 1 WHERE id = ?`, [setId]);
    await db.query(`UPDATE reports SET status = 'resolved', handled_at = NOW() WHERE id = ?`, [id]);

    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to delete set" });
  }
});

// POST verstuurt waarschuwing naar gebruiker (admin)
router.post("/admin/reports/:id/warn", authenticateJWT, requireAdmin, async (req, res) => {
  const { id } = req.params;
  const { message } = req.body;

  if (!message || !message.trim()) {
    return res.status(400).json({ error: "Message is required" });
  }

  try {
    // Reporter van report ophalen
    const [rows] = await db.query(`SELECT reporter_id FROM reports WHERE id = ?`, [id]);
    if (rows.length === 0) return res.status(404).json({ error: "Melding niet gevonden" });

    const userId = rows[0].reporter_id;

    // Warning schrijven naar database
    await db.query(
      `INSERT INTO warnings (report_id, user_id, message) VALUES (?, ?, ?)`,
      [id, userId, message]
    );

    // Report status updaten
    await db.query(`UPDATE reports SET status = 'in_review' WHERE id = ?`, [id]);

    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to send warning" });
  }
});

// POST studenten kunnen zelf een report indienen (niet admin)
router.post("/reports", authenticateJWT, async (req, res) => {
  const { setId, message } = req.body;
  const reporterId = req.user.id; // user uit JWT token

  if (!setId || !message || !message.trim()) {
    return res.status(400).json({ error: "Vul een reden in" });
  }

  try {
    // Report aanmaken
    await db.query(`
      INSERT INTO reports (set_id, reporter_id, message, status, created_at)
      VALUES (?, ?, ?, 'open', NOW())
    `, [setId, reporterId, message.trim()]);

    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Rapporteren mislukt" });
  }
});

export default router;
