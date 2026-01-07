// routes/flashcardSets.js
import express from 'express';
import db from '../config/db.js';
import auth, { optionalAuth } from '../middleware/auth.js';

console.log('✅ flashcardSets router geladen');

const router = express.Router();
// POST /api/flashcard-sets
// Body:
// {
//   title: string,
//   description: string,
//   subject: string,        // dropdown of 'Andere' tekst
//   visibility: "private" | "community",
//   cards: [{ question, answer }, ...]
// }
router.post('/', auth, async (req, res) => {
  const userId = req.user.id;
  const { title, description, subject, visibility, cards, school, year, opleiding } = req.body;
  console.log('POST /api/flashcard-sets body:', req.body);
  if (!title || !Array.isArray(cards) || cards.length === 0) {
    return res
      .status(400)
      .json({ message: 'Titel en minstens één kaart zijn verplicht.' });
  }

  const isPublic = visibility === 'community';
  const hasSchool = !!(school && school.trim());

  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();

    // 1. School opslaan of ophalen (als ingevuld)
    let schoolId = null;
    if (hasSchool) {
      const [existingSchool] = await connection.query(
        'SELECT id FROM schools WHERE name = ?',
        [school.trim()]
      );
      if (existingSchool.length > 0) {
        schoolId = existingSchool[0].id;
      } else {
        const [schoolResult] = await connection.query(
          'INSERT INTO schools (name) VALUES (?)',
          [school.trim()]
        );
        schoolId = schoolResult.insertId;
      }
    }

    // 2. Set opslaan
    const [setResult] = await connection.query(
      `
      INSERT INTO flashcard_sets
      (owner_id, title, description, course_name, is_public,
       has_school, school_id, study_year, programme_name,
       like_count, cards_count, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, NOW(), NOW())
      `,
      [
        userId,
        title,
        description || '',
        subject || null,
        isPublic,
        hasSchool,
        schoolId,
        year ? parseInt(year) : null,
        opleiding || null,
        cards.length
      ]
    );

    const setId = setResult.insertId;

    // 2. Kaarten opslaan
    for (let i = 0; i < cards.length; i++) {
      const card = cards[i];
      if (!card.question && !card.answer) continue;

      await connection.query(
        `
        INSERT INTO flashcards
        (set_id, question, answer, position, created_at, updated_at)
        VALUES (?, ?, ?, ?, NOW(), NOW())
        `,
        [
          setId,
          card.question || '',
          card.answer || '',
          i + 1
        ]
      );
    }

    await connection.commit();

    res.status(201).json({
      id: setId,
      title,
      description,
      subject,
      visibility: isPublic ? 'community' : 'private',
      cardsCount: cards.length
    });
  } catch (err) {
    await connection.rollback();
    console.error(err);
    res.status(500).json({ message: 'Kon set niet opslaan.' });
  } finally {
    connection.release();
  }
});

// GET /api/flashcard-sets/my
router.get('/my', auth, async (req, res) => {
    const userId = req.user.id;
    const connection = await db.getConnection();
  
    try {
      const [rows] = await connection.query(
        `
        SELECT id, title, description, course_name AS subject,
               is_public, cards_count, created_at
        FROM flashcard_sets
        WHERE owner_id = ?
        AND is_deleted = 0
        ORDER BY created_at DESC
        `,
        [userId]
      );
  
      res.json(
        rows.map((row) => ({
          id: row.id,
          title: row.title,
          description: row.description,
          subject: row.subject,
          visibility: row.is_public ? 'community' : 'private',
          cardsCount: row.cards_count,
          createdAt: row.created_at
        }))
      );
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: 'Kon sets niet ophalen.' });
    } finally {
      connection.release();
    }
  });
  
router.get('/test', (req, res) => {
  res.json({ ok: true, message: 'flashcardSets router werkt ✅' });
});

// 2) DB test route (optioneel)
router.get('/db-test', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT 1 + 1 AS result');
    res.json({
      ok: true,
      message: 'DB connectie werkt ✅',
      result: rows[0].result
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      ok: false,
      message: 'Fout bij verbinden met database',
      error: err.message
    });
  }
});

// GET /api/flashcard-sets/schools
router.get('/schools', auth, async (req, res) => {
  const connection = await db.getConnection();
  try {
    const [rows] = await connection.query(
      'SELECT id, name FROM schools ORDER BY name ASC'
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Kon scholen niet ophalen.' });
  } finally {
    connection.release();
  }
});

// GET /api/flashcard-sets/:setId
// Gebruikt optionalAuth zodat publieke sets ook door niet-ingelogde users bekeken kunnen worden
router.get('/:setId', optionalAuth, async (req, res) => {
  const userId = req.user?.id || null;
  const setId = Number(req.params.setId);

  if (!setId) {
    return res.status(400).json({ message: 'Ongeldige set id.' });
  }

  const connection = await db.getConnection();

  try {
    // 1. Set ophalen met owner info en school
    const [setRows] = await connection.query(
      `
      SELECT
        fs.id,
        fs.owner_id,
        fs.title,
        fs.description,
        fs.course_name AS subject,
        fs.is_public,
        fs.cards_count,
        fs.like_count,
        fs.study_year,
        fs.programme_name,
        fs.created_at,
        u.name AS owner_name,
        s.name AS school_name
      FROM flashcard_sets fs
      JOIN users u ON fs.owner_id = u.id
      LEFT JOIN schools s ON fs.school_id = s.id
      WHERE fs.id = ?
      AND fs.is_deleted = 0
      `,
      [setId]
    );

    if (setRows.length === 0) {
      return res.status(404).json({ message: 'Set niet gevonden.' });
    }

    const set = setRows[0];

    // Publieke sets zijn voor iedereen toegankelijk
    // Private sets alleen voor de eigenaar
    if (!set.is_public && set.owner_id !== userId) {
      return res.status(403).json({ message: 'Geen toegang tot deze set.' });
    }

    // 2. Check of user deze set heeft geliket
    let isLiked = false;
    if (userId) {
      const [likeRows] = await connection.query(
        'SELECT 1 FROM set_likes WHERE user_id = ? AND set_id = ?',
        [userId, setId]
      );
      isLiked = likeRows.length > 0;
    }

    // 3. Flashcards ophalen
    const [cards] = await connection.query(
      `
      SELECT id, question, answer, position
      FROM flashcards
      WHERE set_id = ?
      ORDER BY position ASC
      `,
      [setId]
    );

    res.json({
      set: {
        id: set.id,
        title: set.title,
        description: set.description,
        subject: set.subject,
        visibility: set.is_public ? 'community' : 'private',
        cardsCount: set.cards_count,
        likeCount: set.like_count,
        studyYear: set.study_year,
        programmeName: set.programme_name,
        schoolName: set.school_name,
        ownerName: set.owner_name,
        ownerId: set.owner_id,
        isOwner: set.owner_id === userId,
        isLiked,
        createdAt: set.created_at
      },
      cards
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Kon flashcards niet ophalen.' });
  } finally {
    connection.release();
  }
});

export default router;