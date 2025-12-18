import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import flashcardSetsRouter from './src/routes/flashcardSets.js';
import authRouter from './src/routes/auth.js';
import communityRouter from './src/routes/community.js';
import adminDashboardRoutes from './src/routes/AdminDashboard.js';
dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/auth', authRouter);
app.use('/api/flashcard-sets', flashcardSetsRouter);
app.use('/api/community', communityRouter)
app.use('/api/admin', adminDashboardRoutes);

// simpele test direct in app.js (optioneel, maar handig)
app.get('/ping', (req, res) => {
  res.send('pong');
});

app.get("/health", (req, res) => {
  res.json({ status: "OK" });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log("Backend running on port " + PORT);
});