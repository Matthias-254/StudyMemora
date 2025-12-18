import express from 'express';
import db from '../config/db.js';

const router = express.Router();

/**
 * GET /api/admin/dashboard
 */
router.get('/dashboard', async (req, res) => {
  try {
    
    const [[{ totalUsers }]] = await db.query(
      'SELECT COUNT(*) AS totalUsers FROM users'
    );

    
    const [[{ adminCount }]] = await db.query(
      "SELECT COUNT(*) AS adminCount FROM users WHERE role = 'admin'"
    );

    // aantal reports
    const [[{ totalReports }]] = await db.query(
      'SELECT COUNT(*) AS totalReports FROM reports'
    );

    res.json({
      users: {
        total: totalUsers,
        admins: adminCount,
      },
      reports: {
        total: totalReports,
      },
    });
  } catch (error) {
    console.error('Admin dashboard error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
