import express from 'express'; // Express server routes
import db from '../config/db.js'; // Database connectie
import { authenticateJWT, requireAdmin } from '../routes/auth.js'; // Middleware voor auth + admin

const router = express.Router();   // Router object

/**
 * GET /api/admin/dashboard
 * Admin dashboard data
 */
router.get(
  '/dashboard',
  authenticateJWT,   // Checkt of gebruiker ingelogd is via token
  requireAdmin,       // Checkt of gebruiker admin rol heeft
  async (req, res) => {
    try {

      // Telt alle gebruikers
      const [[{ totalUsers }]] = await db.query(
        'SELECT COUNT(*) AS totalUsers FROM users'
      );

      // Telt hoeveel admins er zijn
      const [[{ adminCount }]] = await db.query(
        "SELECT COUNT(*) AS adminCount FROM users WHERE role = 'admin'"
      );

      // Telt aantal reports
      const [[{ totalReports }]] = await db.query(
        'SELECT COUNT(*) AS totalReports FROM reports'
      );

      // Stuurt dashboard data terug naar frontend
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
  }
);

export default router;  // Export zodat server dit kan gebruiken
