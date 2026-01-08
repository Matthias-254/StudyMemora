import express from "express";
import db from "../config/db.js";
import auth from "../middleware/auth.js";

const router = express.Router();

/*GET /api/admin/reports*/
router.get("/admin/reports", async (req, res) => {
  try {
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

/*GET /api/admin/reports/:id*/
router.get("/admin/reports/:id", async (req, res) => {
  const { id } = req.params;

  try {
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

/*GET /api/admin/reports/:id/flashcards*/
router.get("/admin/reports/:id/flashcards", async (req, res) => {
  const { id } = req.params;

  try {
    // 1) set_id ophalen van report
    const [reportRows] = await db.query(
      `SELECT set_id FROM reports WHERE id = ?`,
      [id]
    );

    if (reportRows.length === 0) {
      return res.status(404).json({ error: "Melding niet gevonden" });
    }

    const setId = reportRows[0].set_id;

    // 2) flashcards ophalen van set (beperkt tot 6)
    const [cards] = await db.query(
      `
      SELECT id, question, answer
      FROM flashcards
      WHERE set_id = ?
      ORDER BY id ASC
      LIMIT 6
      `,
      [setId]
    );

    res.json(cards);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch flashcards" });
  }
});

/*PATCH /api/admin/reports/:id/close*/
router.patch("/admin/reports/:id/close", async (req, res) => {
  const { id } = req.params;

  try {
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

/*PATCH /api/admin/reports/:id/hide-set*/
router.patch("/admin/reports/:id/hide-set", async (req, res) => {
  const { id } = req.params;

  try {
    const [rows] = await db.query(`SELECT set_id FROM reports WHERE id = ?`, [id]);
    if (rows.length === 0) return res.status(404).json({ error: "Melding niet gevonden" });

    const setId = rows[0].set_id;

    await db.query(`UPDATE flashcard_sets SET is_hidden = 1 WHERE id = ?`, [setId]);
    await db.query(`UPDATE reports SET status = 'resolved', handled_at = NOW() WHERE id = ?`, [id]);

    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to hide set" });
  }
});

/*PATCH /api/admin/reports/:id/delete-set*/
router.patch("/admin/reports/:id/delete-set", async (req, res) => {
  const { id } = req.params;

  try {
    const [rows] = await db.query(`SELECT set_id FROM reports WHERE id = ?`, [id]);
    if (rows.length === 0) return res.status(404).json({ error: "Melding niet gevonden" });

    const setId = rows[0].set_id;

    await db.query(`UPDATE flashcard_sets SET is_deleted = 1 WHERE id = ?`, [setId]);
    await db.query(`UPDATE reports SET status = 'resolved', handled_at = NOW() WHERE id = ?`, [id]);

    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to delete set" });
  }
});

/*POST /api/admin/reports/:id/warn*/
router.post("/admin/reports/:id/warn", async (req, res) => {
  const { id } = req.params;
  const { message } = req.body;

  if (!message || !message.trim()) {
    return res.status(400).json({ error: "Message is required" });
  }

  try {
    const [rows] = await db.query(`SELECT reporter_id FROM reports WHERE id = ?`, [id]);
    if (rows.length === 0) return res.status(404).json({ error: "Melding niet gevonden" });

    const userId = rows[0].reporter_id;

    await db.query(
      `INSERT INTO warnings (report_id, user_id, message) VALUES (?, ?, ?)`,
      [id, userId, message]
    );

    await db.query(`UPDATE reports SET status = 'in_review' WHERE id = ?`, [id]);

    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to send warning" });
  }
});

// student rapporteert een set
router.post("/reports", auth, async (req, res) => {
  const { setId, message } = req.body;
  const reporterId = req.user.id;

  if (!setId || !message || !message.trim()) {
    return res.status(400).json({ error: "Vul een reden in" });
  }

  try {
    await db.query(
      `INSERT INTO reports (set_id, reporter_id, message, status, created_at)
       VALUES (?, ?, ?, 'open', NOW())`,
      [setId, reporterId, message.trim()]
    );

    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Rapporteren mislukt" });
  }
});

export default router;
