// Express framework
import express from "express";

// Database connectie
import db from "../config/db.js";

// Validatie helpers voor query/body
import { query, body, validationResult } from "express-validator";

// Middleware voor login + optionele login
import auth, { optionalAuth } from "../middleware/auth.js";

// Nieuwe Express router
const router = express.Router();

// Controleert of validatie fouten bevat
function validate(req, res, next) {
  const errors = validationResult(req); // Haalt validatie fouten op
  if (!errors.isEmpty()) {
    return res.status(400).json(errors.array()); // Stuurt fouten terug
  }
  next(); // Gaat verder als alles ok is
}

// Haalt publieke sets op + filters (bezoekers en users)
router.get(
  "/sets",
  optionalAuth, // Login optioneel
  [
    query("search").optional().isString().trim(),        // Zoekterm
    query("school_id").optional().isInt(),               // School filter
    query("study_year").optional().isInt(),              // Studiejaar
    query("programme_name").optional().isString().trim(),// Opleiding
    query("course_name").optional().isString().trim(),   // Vak
  ],
  validate, // Valideert query parameters
  async (req, res) => {

    // Haalt filters uit query
    const { search, school_id, study_year, programme_name, course_name } = req.query;

    // User ID indien ingelogd, anders null
    const userId = req.user?.id ?? null;

    // Basis SQL query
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
              ) AS is_liked`     // Check of user deze set geliked heeft
            : `0 AS is_liked`    // Visitor → altijd false
        }
      FROM flashcard_sets fs
      JOIN users u ON fs.owner_id = u.id
      WHERE fs.is_public = true
        AND fs.is_deleted = 0
        AND fs.is_hidden = 0
    `;

    // Parameters voor prepared statement
    const params = [];
    if (userId) params.push(userId);

    // Filter op zoekterm
    if (search) {
      sql += ` AND (fs.title LIKE ? OR fs.course_name LIKE ?)`;
      params.push(`%${search}%`, `%${search}%`);
    }

    // Filter op school
    if (school_id) {
      sql += ` AND fs.school_id = ?`;
      params.push(school_id);
    }

    // Filter op studiejaar
    if (study_year) {
      sql += ` AND fs.study_year = ?`;
      params.push(study_year);
    }

    // Filter op opleiding (LIKE voor flexibele matching)
    if (programme_name) {
      sql += ` AND fs.programme_name LIKE ?`;
      params.push(`%${programme_name}%`);
    }

    // Filter op vak
    if (course_name) {
      sql += ` AND fs.course_name = ?`;
      params.push(courseNameOrCourseName(course_name));
    }

    // Query uitvoeren
    const [sets] = await db.query(sql, params);

    // Resultaat terugsturen
    res.json(sets);
  }
);

// Maakt course_name veilig (trimt spaties)
function courseNameOrCourseName(v) {
  if (typeof v !== "string") return v;
  return v.trim();
}

// Haalt één publieke set + flashcards op
router.get("/sets/:id", async (req, res) => {
  const setId = req.params.id; // Set ID uit URL

  // Haalt set info op (alleen publiek, niet verborgen, niet verwijderd)
  const [[set]] = await db.query(
    `SELECT fs.*, u.name AS owner_name
     FROM flashcard_sets fs
     JOIN users u ON fs.owner_id = u.id
     WHERE fs.id = ?
       AND fs.is_public = true
       AND fs.is_deleted = 0
       AND fs.is_hidden = 0`,
    [setId]
  );

  // Set niet gevonden
  if (!set) {
    return res.status(404).json({ error: "Set niet gevonden" });
  }

  // Haalt flashcards van set op
  const [cards] = await db.query(
    `SELECT id, question, answer, position
     FROM flashcards
     WHERE set_id = ?
     ORDER BY position`,
    [setId]
  );

  // Stuurt set + kaarten terug
  res.json({ set, cards });
});

// Slaat een zoekopdracht op (ingelogde user)
router.post(
  "/searches",
  auth, // Login verplicht
  [body("name").notEmpty(), body("filters").isObject()],
  validate,
  async (req, res) => {

    // User ID uit JWT
    const userId = req.user.id;

    // Naam + filters uit body
    const { name, filters } = req.body;

    // Zoekt zoekopdracht op in database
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

    // Bevestiging
    res.status(201).json({ message: "Zoekopdracht opgeslagen" });
  }
);

// Like een set (ingelogde user)
router.post("/sets/:id/like", auth, async (req, res) => {
  const userId = req.user.id;   // Gebruiker
  const setId = req.params.id; // Set

  // Probeert like toe te voegen
  const [result] = await db.query(
    `INSERT IGNORE INTO set_likes (user_id, set_id) VALUES (?, ?)`,
    [userId, setId]
  );

  // Like teller verhogen als insert gelukt is
  if (result.affectedRows === 1) {
    await db.query(
      `UPDATE flashcard_sets SET like_count = like_count + 1 WHERE id = ?`,
      [setId]
    );
  }

  res.json({ message: "OK", liked: true });
});

// Unlike een set
router.delete("/sets/:id/like", auth, async (req, res) => {
  const userId = req.user.id;   // Gebruiker
  const setId = req.params.id; // Set

  // Verwijdert like
  const [result] = await db.query(
    `DELETE FROM set_likes WHERE user_id = ? AND set_id = ?`,
    [userId, setId]
  );

  // Like teller verlagen (niet onder 0)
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

// Rapporteert een set (ingelogde user)
// Eigenaar mag eigen set NIET rapporteren
router.post(
  "/sets/:id/report",
  auth,
  [body("message").notEmpty()],
  validate,
  async (req, res) => {

    const userId = req.user.id; // Gebruiker
    const setId = req.params.id; // Set
    const { message } = req.body; // Reden

    // Check of set bestaat en of gebruiker niet de eigenaar is
    const [[set]] = await db.query(
      `SELECT owner_id FROM flashcard_sets WHERE id = ?`,
      [setId]
    );

    if (!set) {
      return res.status(404).json({ error: "Set niet gevonden" });
    }

    // Eigenaar mag eigen set niet rapporteren
    if (set.owner_id === userId) {
      return res.status(403).json({ error: "Je kunt je eigen set niet rapporteren" });
    }

    // Slaat report op
    await db.query(
      `INSERT INTO reports (set_id, reporter_id, message, status, created_at)
       VALUES (?, ?, ?, 'open', NOW())`,
      [setId, userId, message]
    );

    res.status(201).json({ message: "Rapport verzonden" });
  }
);

// Haalt alle scholen op (voor filter dropdown)
router.get("/schools", async (req, res) => {
  const [schools] = await db.query(
    "SELECT id, name FROM schools ORDER BY name"
  );

  res.json(schools);
});

// Router exporteren
export default router;
