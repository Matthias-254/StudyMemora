import express from "express";
import db from "../config/db.js";

const router = express.Router();

/**
 * GET /api/admin/reports
 */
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
      ORDER BY r.created_at DESC
    `);

    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch reports" });
  }
});

/**
 * GET /api/admin/reports/:id
 */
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

/**
 * PATCH /api/admin/reports/:id/close
 */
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

export default router;
