const express = require("express");
const { v4: uuid } = require("uuid");
const db = require("../database/db");
const { authenticate } = require("../middleware/auth");
const { checkBadgeUnlocks, updateSkillMastery } = require("../ai/adaptiveEngine");

const router = express.Router();

// ── GET /api/sessions ────────────────────────────────────────────────────────
router.get("/", authenticate, (req, res) => {
  const { childId } = req.query;
  const rows = db.prepare(
    `SELECT s.*, l.title as lesson_title, l.subject
     FROM sessions s JOIN lessons l ON l.id = s.lesson_id
     WHERE s.child_id = ? ORDER BY s.started_at DESC LIMIT 50`
  ).all(childId);

  res.json({ success: true, data: rows.map((r) => ({
    id: r.id, childId: r.child_id, lessonId: r.lesson_id,
    lessonTitle: r.lesson_title, subject: r.subject,
    startedAt: r.started_at, completedAt: r.completed_at,
    durationMinutes: r.duration_minutes, score: r.score,
    xpEarned: r.xp_earned, attentionSpan: r.attention_span,
    activitiesCompleted: r.activities_completed, activitiesTotal: r.activities_total,
  })) });
});

// ── POST /api/sessions ───────────────────────────────────────────────────────
router.post("/", authenticate, (req, res) => {
  const { childId, lessonId } = req.body;
  if (!childId || !lessonId) return res.status(400).json({ success: false, message: "childId et lessonId requis" });

  const id = uuid();
  const activitiesTotal = db.prepare("SELECT COUNT(*) as c FROM activities WHERE lesson_id = ?").get(lessonId)?.c || 0;

  db.prepare(
    `INSERT INTO sessions (id, child_id, lesson_id, activities_total) VALUES (?, ?, ?, ?)`
  ).run(id, childId, lessonId, activitiesTotal);

  res.status(201).json({ success: true, data: { id, childId, lessonId } });
});

// ── PATCH /api/sessions/:id/complete ─────────────────────────────────────────
router.patch("/:id/complete", authenticate, async (req, res) => {
  const { score, durationMinutes, activitiesCompleted, xpEarned, attentionSpan, answers } = req.body;
  const session = db.prepare("SELECT * FROM sessions WHERE id = ?").get(req.params.id);
  if (!session) return res.status(404).json({ success: false, message: "Session introuvable" });

  const now = new Date().toISOString();
  db.prepare(`
    UPDATE sessions SET
      completed_at = ?, duration_minutes = ?, activities_completed = ?,
      score = ?, xp_earned = ?, attention_span = ?
    WHERE id = ?
  `).run(now, durationMinutes || 0, activitiesCompleted || 0, score || 0, xpEarned || 0, attentionSpan || 80, req.params.id);

  // Update child XP and stats
  const child = db.prepare("SELECT * FROM children WHERE id = ?").get(session.child_id);
  const newXp = child.xp + (xpEarned || 0);
  const newLevel = Math.floor(newXp / 200) + 1;
  const newSessions = child.total_sessions + 1;
  const newTime = child.total_time_minutes + (durationMinutes || 0);

  // Update streak
  const today = new Date().toDateString();
  const lastActive = child.last_active ? new Date(child.last_active).toDateString() : null;
  const yesterday = new Date(Date.now() - 86400000).toDateString();
  let newStreak = child.streak_days;
  if (lastActive !== today) {
    newStreak = lastActive === yesterday ? newStreak + 1 : 1;
  }

  db.prepare(`
    UPDATE children SET xp = ?, level = ?, total_sessions = ?, total_time_minutes = ?,
      streak_days = ?, last_active = ?, current_difficulty = ?
    WHERE id = ?
  `).run(newXp, newLevel, newSessions, newTime, newStreak, now, session.adaptive_level, session.child_id);

  // Update skill mastery based on lesson subject
  const lesson = db.prepare("SELECT * FROM lessons WHERE id = ?").get(session.lesson_id);
  if (lesson && score) {
    updateSkillMastery(session.child_id, lesson.subject, score);
  }

  // Check for new badges
  const newBadges = checkBadgeUnlocks(session.child_id);

  // Record adaptive events if answers provided
  if (answers && Array.isArray(answers)) {
    const insertEvent = db.prepare(`
      INSERT INTO adaptive_events (id, child_id, activity_id, event_type, is_correct, time_taken, difficulty)
      VALUES (?, ?, ?, 'answer', ?, ?, ?)
    `);
    for (const a of answers) {
      insertEvent.run(uuid(), session.child_id, a.activityId, a.isCorrect ? 1 : 0, a.timeTaken, session.adaptive_level);
    }
  }

  res.json({ success: true, data: { newXp, newLevel, newStreak, newBadges } });
});

module.exports = router;
