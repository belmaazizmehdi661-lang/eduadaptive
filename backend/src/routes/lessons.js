const express = require("express");
const db = require("../database/db");
const { authenticate } = require("../middleware/auth");
const { computeRecommendation } = require("../ai/adaptiveEngine");

const router = express.Router();

const formatLesson = (row) => ({
  id: row.id,
  title: row.title,
  subject: row.subject,
  gradeLevel: JSON.parse(row.grade_levels || "[]"),
  ageGroup: row.age_group,
  duration: row.duration,
  videoUrl: row.video_url,
  thumbnail: row.thumbnail || "",
  description: row.description,
  objectives: JSON.parse(row.objectives || "[]"),
  difficulty: row.difficulty,
  xpReward: row.xp_reward,
  activities: db.prepare("SELECT * FROM activities WHERE lesson_id = ?").all(row.id).map((a) => ({
    id: a.id,
    lessonId: a.lesson_id,
    type: a.type,
    title: a.title,
    description: a.description,
    content: JSON.parse(a.content),
    difficulty: a.difficulty,
    xpReward: a.xp_reward,
    timeLimit: a.time_limit,
  })),
});

// ── GET /api/lessons ────────────────────────────────────────────────────────
router.get("/", authenticate, (req, res) => {
  const { gradeLevel, subject } = req.query;
  let query = "SELECT * FROM lessons WHERE 1=1";
  const params = [];

  if (gradeLevel) {
    query += " AND grade_levels LIKE ?";
    params.push(`%"${gradeLevel}"%`);
  }
  if (subject) {
    query += " AND subject = ?";
    params.push(subject);
  }

  const rows = db.prepare(query).all(...params);
  res.json({ success: true, data: rows.map(formatLesson) });
});

// ── GET /api/lessons/daily/:childId ────────────────────────────────────────
router.get("/daily/:childId", authenticate, (req, res) => {
  const child = db.prepare("SELECT * FROM children WHERE id = ?").get(req.params.childId);
  if (!child) return res.status(404).json({ success: false, message: "Profil introuvable" });

  // Get lessons matching child's grade level
  const candidates = db.prepare(
    `SELECT * FROM lessons WHERE grade_levels LIKE ? ORDER BY RANDOM() LIMIT 5`
  ).all(`%"${child.grade_level}"%`);

  // Filter out already completed today
  const today = new Date().toISOString().slice(0, 10);
  const completedToday = db.prepare(
    `SELECT lesson_id FROM sessions WHERE child_id = ? AND completed_at LIKE ? AND score >= 60`
  ).all(child.id, `${today}%`).map((s) => s.lesson_id);

  const filtered = candidates.filter((l) => !completedToday.includes(l.id));
  const lesson = filtered[0] || candidates[0];

  if (!lesson) return res.status(404).json({ success: false, message: "Aucune leçon disponible" });
  res.json({ success: true, data: formatLesson(lesson) });
});

// ── GET /api/lessons/:id ────────────────────────────────────────────────────
router.get("/:id", authenticate, (req, res) => {
  const row = db.prepare("SELECT * FROM lessons WHERE id = ?").get(req.params.id);
  if (!row) return res.status(404).json({ success: false, message: "Leçon introuvable" });
  res.json({ success: true, data: formatLesson(row) });
});

module.exports = router;
