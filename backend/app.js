import express from "express";
import dotenv from "dotenv";
import cors from "cors";

import authRouter from "./src/routes/auth.js";
import flashcardSetsRouter from "./src/routes/flashcardSets.js";
import communityRouter from "./src/routes/community.js";
import usersRouter from "./src/routes/users.js";
import adminProfileRouter from "./src/routes/adminProfile.js";
<<<<<<< HEAD
import reportsRoutes from "./src/routes/reports.js";
import savedSearchesRouter from "./src/routes/savedSearches.js";
import changePasswordRouter from "./src/routes/change-password.js";

=======
import reportsRoutes from "./src/routes/reports.js"; 
import contactRouter from "./src/routes/contact.js";
>>>>>>> AdminPageReports

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

// ROUTES
app.use("/api/auth", authRouter);
app.use("/api/flashcard-sets", flashcardSetsRouter);
app.use("/api/community", communityRouter);
app.use("/api/users", usersRouter);
app.use("/api/admin", adminProfileRouter);
app.use("/api", reportsRoutes);
<<<<<<< HEAD
app.use("/api/saved-searches", savedSearchesRouter);
app.use("/api/change-password", changePasswordRouter);

=======
app.use("/api", contactRouter);
>>>>>>> AdminPageReports

// TEST
app.get("/ping", (req, res) => res.send("pong"));
app.get("/health", (req, res) => res.json({ status: "OK" }));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Backend running on port ${PORT}`);
});

export default app;
