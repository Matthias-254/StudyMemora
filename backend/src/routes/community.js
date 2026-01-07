import express from 'express';
import db from '../config/db.js';
import { query, body, validationResult } from 'express-validator';
import auth from '../middleware/auth.js';


const router = express.Router();

/* HELPER: VALIDATIE RESULTAAT */
function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json(errors.array());
  }
  next();
}

/* GET /api/community/sets => Visitor & User, => Zoeken + filteren (automatisch) */
router.get(
  '/sets',
  [
    query('search').optional().isString().trim(),
    query('school_id').optional().isInt(),
    query('study_year').optional().isInt(),
    query('programme_name').optional().isString().trim(),
    query('course_name').optional().isString().trim(),
  ],
  validate,
  async (req, res) => {
    const {
      search,
      school_id,
      study_year,
      programme_name,
      course_name
    } = req.query;

    let sql = `
      SELECT 
        fs.id,
        fs.title,
        fs.description,
        fs.like_count,
        fs.cards_count,
        fs.is_public,
        fs.created_at,
        u.id AS owner_id,
        u.name AS owner_name
      FROM flashcard_sets fs
      JOIN users u ON fs.owner_id = u.id
      WHERE fs.is_public = true
    `;

    const params = [];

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
      params.push(course_name);
    }

    const [sets] = await db.query(sql, params);
    res.json(sets);
  }
);

/* ======================================================
   GET /api/community/autocomplete/schools
   → Geeft bestaande scholen terug (autocomplete)
   → Leest alleen, maakt niets aan
====================================================== */
router.get("/autocomplete/schools", async (req, res) => {
  const q = req.query.q?.trim();

  if (!q) return res.json([]);

  const [rows] = await db.query(
    `
    SELECT DISTINCT s.id, s.name
    FROM schools s
    WHERE s.name LIKE ?
    ORDER BY s.name
    LIMIT 10
    `,
    [`%${q}%`]
  );

  res.json(rows);
});


/* GET /api/community/sets/:id => Visitor &  UserVolledige set + flashcards */
router.get('/sets/:id', async (req, res) => {
  const setId = req.params.id;

  const [[set]] = await db.query(
    `SELECT fs.*, u.name AS owner_name
     FROM flashcard_sets fs
     JOIN users u ON fs.owner_id = u.id
     WHERE fs.id = ? AND fs.is_public = true`,
    [setId]
  );

  if (!set) {
    return res.status(404).json({ error: 'Set niet gevonden' });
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

/*  POST /api/community/searches =>ALLEEN INGelogde USER => Zoekopdracht opslaan */
router.post(
  '/searches',
  auth,
  [
    body('name').notEmpty(),
    body('filters').isObject()
  ],
  validate,
  async (req, res) => {
    const userId = req.user.userId;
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
        filters.search || null
      ]
    );

    res.status(201).json({ message: 'Zoekopdracht opgeslagen' });
  }
);

/* POST /api/community/sets/:id/lik => INGelogde USER */
router.post(
  '/sets/:id/like',
  auth,
  async (req, res) => {
    const userId = req.user.userId;
    const setId = req.params.id;

    await db.query(
      `INSERT IGNORE INTO set_likes (user_id, set_id)
       VALUES (?, ?)`,
      [userId, setId]
    );

    await db.query(
      `UPDATE flashcard_sets 
       SET like_count = like_count + 1
       WHERE id = ?`,
      [setId]
    );

    res.json({ message: 'Set geliket' });
  }
);

/* POST /api/community/sets/:id/report => INGelogde USER */
router.post(
  '/sets/:id/report',
  auth,
  [body('message').notEmpty()],
  validate,
  async (req, res) => {
    const userId = req.user.userId;
    const setId = req.params.id;
    const { message } = req.body;

    await db.query(
      `INSERT INTO reports (set_id, reporter_id, message, status, created_at)
       VALUES (?, ?, ?, 'open', NOW())`,
      [setId, userId, message]
    );

    res.status(201).json({ message: 'Rapport verzonden' });
  }
);

export default router;
