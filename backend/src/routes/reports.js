import express from "express";
import db from "../config/db.js";

const router = express.Router();

/**
 * GET /api/admin/reports
 * Returns: id, set_title, reason, reported_by, status, created_at
 */
router.get("/admin/reports", async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT
        r.id,
        f.title AS set_title,
        r.message AS reason,
        u.username AS reported_by,
        r.status,
        r.created_at
      FROM reports r
      JOIN flashcard_sets f ON r.set_id = f.id
      JOIN users u ON r.reporter_id = u.id
      ORDER BY r.created_at DESC
    `);

    res.json(rows);
  } catch (err) {
    console.error("GET /api/admin/reports error:", err);
    res.status(500).json({ error: "Failed to fetch reports" });
  }
});

export default router;
