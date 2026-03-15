const express = require("express");
const { v4: uuid } = require("uuid");
const db = require("../database/db");
const { authenticate } = require("../middleware/auth");
const { computeRecommendation, computeAdaptiveDifficulty } = require("../ai/adaptiveEngine");

const router = express.Router();

// ── GET /api/adaptive/recommend/:childId ──────────────────────────────────
router.get("/recommend/:childId", authenticate, (req, res) => {
  const rec = computeRecommendation(req.params.childId);
  if (!rec) return res.status(404).json({ success: false, message: "Pas de recommandation disponible" });
  res.json({ success: true, data: rec });
});

// ── POST /api/adaptive/adjust ──────────────────────────────────────────────
// Called after each activity to record and adjust difficulty
router.post("/adjust", authenticate, (req, res) => {
  const { childId, activityId, score, timeTaken, hintUsed } = req.body;
  if (!childId) return res.status(400).json({ success: false, message: "childId requis" });

  // Record the event
  const child = db.prepare("SELECT current_difficulty FROM children WHERE id = ?").get(childId);
  db.prepare(`
    INSERT INTO adaptive_events (id, child_id, activity_id, event_type, is_correct, time_taken, difficulty)
    VALUES (?, ?, ?, 'answer', ?, ?, ?)
  `).run(uuid(), childId, activityId, score >= 60 ? 1 : 0, timeTaken || 20, child?.current_difficulty || "facile");

  // Record hint usage
  if (hintUsed) {
    db.prepare(`
      INSERT INTO adaptive_events (id, child_id, activity_id, event_type, difficulty)
      VALUES (?, ?, ?, 'hint_used', ?)
    `).run(uuid(), childId, activityId, child?.current_difficulty || "facile");
  }

  // Recompute difficulty
  const newDifficulty = computeAdaptiveDifficulty(childId);

  res.json({
    success: true,
    data: {
      newDifficulty,
      showHint: score < 50, // AI suggests showing hint if struggling
      encouragement: score >= 80 ? "Excellent ! Tu progresses très vite ! 🚀" :
                     score >= 60 ? "Bien joué ! Continue comme ça ! 👍" :
                     "Ne t'inquiète pas, chaque erreur est une occasion d'apprendre ! 💪",
    },
  });
});

module.exports = router;
