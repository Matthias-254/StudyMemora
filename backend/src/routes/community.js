import express from "express";
import db from "../config/db.js";
import { query, body, validationResult } from "express-validator";
import auth, { optionalAuth } from "../middleware/auth.js";

const router = express.Router();

/* HELPER: VALIDATIE RESULTAAT */
function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json(errors.array());
  }
  next();
}

/* GET /api/community/sets => Visitor & User => Zoeken + filteren (automatisch)
   - Public voor iedereen
   - Als token meegestuurd wordt: geeft ook is_liked terug
*/
router.get(
  "/sets",
  optionalAuth,
  [
    query("search").optional().isString().trim(),
    query("school_id").optional().isInt(),
    query("study_year").optional().isInt(),
    query("programme_name").optional().isString().trim(),
    query("course_name").optional().isString().trim(),
  ],
  validate,
  async (req, res) => {
    const { search, school_id, study_year, programme_name, course_name } = req.query;

    const userId = req.user?.id ?? null;

    let sql = `
      SELECT 
        fs.id,
        fs.title,
        fs.description,
        fs.course_name,
        fs.like_count,
        fs.cards_count,
        fs.is_public,
        fs.created_at,
        u.id AS owner_id,
        u.name AS owner_name,
        ${
          userId
            ? `EXISTS(
                SELECT 1 FROM set_likes sl
                WHERE sl.set_id = fs.id AND sl.user_id = ?
              ) AS is_liked`
            : `0 AS is_liked`
        }
      FROM flashcard_sets fs
      JOIN users u ON fs.owner_id = u.id
      WHERE fs.is_public = true
    `;

    const params = [];
    if (userId) params.push(userId);

    if (search) {
      sql += ` AND (fs.title LIKE ? OR fs.course_name LIKE ?)`;
      params.push(`%${search}%`, `%${search}%`);
    }

    if (school_id) {
      sql += ` AND fs.school_id = ?`;
      params.push(school_id);
    }

    if (study_year) {
      sql += ` AND fs.study_year = ?`;
      params.push(study_year);
    }

    if (programme_name) {
      sql += ` AND fs.programme_name = ?`;
      params.push(programme_name);
    }

    if (course_name) {
      sql += ` AND fs.course_name = ?`;
      params.push(courseNameOrCourseName(course_name));
    }

    const [sets] = await db.query(sql, params);
    res.json(sets);
  }
);

// helper: soms komen er spaties/rare values; dit houdt het veilig
function courseNameOrCourseName(v) {
  if (typeof v !== "string") return v;
  return v.trim();
}

/* GET /api/community/sets/:id => Visitor & User => Volledige set + flashcards */
router.get("/sets/:id", async (req, res) => {
  const setId = req.params.id;

  const [[set]] = await db.query(
    `SELECT fs.*, u.name AS owner_name
     FROM flashcard_sets fs
     JOIN users u ON fs.owner_id = u.id
     WHERE fs.id = ? AND fs.is_public = true`,
    [setId]
  );

  if (!set) {
    return res.status(404).json({ error: "Set niet gevonden" });
  }

  const [cards] = await db.query(
    `SELECT id, question, answer, position
     FROM flashcards
     WHERE set_id = ?
     ORDER BY position`,
    [setId]
  );

  res.json({ set, cards });
});

/* POST /api/community/searches => ALLEEN ingelogde user => Zoekopdracht opslaan */
router.post(
  "/searches",
  auth,
  [body("name").notEmpty(), body("filters").isObject()],
  validate,
  async (req, res) => {
    // ✅ FIX: middleware zet req.user.id (niet userId)
    const userId = req.user.id;
    const { name, filters } = req.body;

    await db.query(
      `INSERT INTO favorite_searches 
       (user_id, name, has_school, school_id, study_year, programme_name, course_name, title_query)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        userId,
        name,
        !!filters.school_id,
        filters.school_id || null,
        filters.study_year || null,
        filters.programme_name || null,
        filters.course_name || null,
        filters.search || null,
      ]
    );

    res.status(201).json({ message: "Zoekopdracht opgeslagen" });
  }
);

/* POST /api/community/sets/:id/like => ingelogde user => LIKE
   ✅ verhoog like_count alleen als insert echt gebeurt
*/
router.post("/sets/:id/like", auth, async (req, res) => {
  const userId = req.user.id;
  const setId = req.params.id;

  const [result] = await db.query(
    `INSERT IGNORE INTO set_likes (user_id, set_id) VALUES (?, ?)`,
    [userId, setId]
  );

  if (result.affectedRows === 1) {
    await db.query(
      `UPDATE flashcard_sets SET like_count = like_count + 1 WHERE id = ?`,
      [setId]
    );
  }

  res.json({ message: "OK", liked: true });
});

/* DELETE /api/community/sets/:id/like => ingelogde user => UNLIKE */
router.delete("/sets/:id/like", auth, async (req, res) => {
  const userId = req.user.id;
  const setId = req.params.id;

  const [result] = await db.query(
    `DELETE FROM set_likes WHERE user_id = ? AND set_id = ?`,
    [userId, setId]
  );

  if (result.affectedRows === 1) {
    await db.query(
      `UPDATE flashcard_sets
       SET like_count = GREATEST(like_count - 1, 0)
       WHERE id = ?`,
      [setId]
    );
  }

  res.json({ message: "OK", liked: false });
});

/* POST /api/community/sets/:id/report => ingelogde user */
router.post(
  "/sets/:id/report",
  auth,
  [body("message").notEmpty()],
  validate,
  async (req, res) => {
    const userId = req.user.id;
    const setId = req.params.id;
    const { message } = req.body;

    await db.query(
      `INSERT INTO reports (set_id, reporter_id, message, status, created_at)
       VALUES (?, ?, ?, 'open', NOW())`,
      [setId, userId, message]
    );

    res.status(201).json({ message: "Rapport verzonden" });
  }
);

// GET /api/schools. school ophalen van date base voor school/uinversiteit filtering veld
router.get("/schools", async (req, res) => {
  const [schools] = await db.query(
    "SELECT id, name FROM schools ORDER BY name"
  );
  res.json(schools);
});


export default router;