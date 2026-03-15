const express = require("express");
const db = require("../database/db");
const { authenticate } = require("../middleware/auth");
const { computeChildInsights } = require("../ai/adaptiveEngine");

const router = express.Router();

// ── GET /api/progress/skills/:childId ─────────────────────────────────────
router.get("/skills/:childId", authenticate, (req, res) => {
  const rows = db.prepare(`
    SELECT s.*, cs.mastery_level, cs.unlocked
    FROM skills s
    LEFT JOIN child_skills cs ON cs.skill_id = s.id AND cs.child_id = ?
    ORDER BY s.subject, s.id
  `).all(req.params.childId);

  const skills = rows.map((r) => ({
    id: r.id,
    subject: r.subject,
    name: r.name,
    description: r.description,
    icon: r.icon,
    color: r.color,
    masteryLevel: r.mastery_level || 0,
    unlocked: (r.unlocked || 0) === 1,
    prerequisites: JSON.parse(r.prerequisites || "[]"),
    children: [],
  }));

  // Build children relationships
  for (const skill of skills) {
    for (const other of skills) {
      if (other.prerequisites.includes(skill.id)) {
        skill.children = skill.children || [];
        skill.children.push(other.id);
      }
    }
  }

  res.json({ success: true, data: skills });
});

// ── GET /api/progress/insights/:childId ───────────────────────────────────
router.get("/insights/:childId", authenticate, (req, res) => {
  const insights = computeChildInsights(req.params.childId);
  if (!insights) return res.status(404).json({ success: false, message: "Profil introuvable" });
  res.json({ success: true, data: insights });
});

// ── GET /api/progress/stats/:childId ──────────────────────────────────────
router.get("/stats/:childId", authenticate, (req, res) => {
  const childId = req.params.childId;

  const weeklyData = db.prepare(`
    SELECT
      strftime('%w', started_at) as day_of_week,
      COUNT(*) as session_count,
      AVG(score) as avg_score,
      SUM(duration_minutes) as total_minutes
    FROM sessions
    WHERE child_id = ? AND started_at >= datetime('now', '-7 days')
    GROUP BY day_of_week
    ORDER BY day_of_week
  `).all(childId);

  const subjectStats = db.prepare(`
    SELECT l.subject, AVG(s.score) as avg_score, COUNT(*) as session_count
    FROM sessions s JOIN lessons l ON l.id = s.lesson_id
    WHERE s.child_id = ? AND s.completed_at IS NOT NULL
    GROUP BY l.subject
  `).all(childId);

  const recentBadges = db.prepare(`
    SELECT b.*, cb.earned_at FROM badges b
    JOIN child_badges cb ON cb.badge_id = b.id
    WHERE cb.child_id = ? ORDER BY cb.earned_at DESC LIMIT 5
  `).all(childId);

  const overview = db.prepare(`
    SELECT
      COUNT(*) as total_sessions,
      SUM(duration_minutes) as total_minutes,
      AVG(score) as avg_score,
      MAX(score) as best_score
    FROM sessions
    WHERE child_id = ? AND completed_at IS NOT NULL
  `).get(childId);

  res.json({
    success: true,
    data: {
      weeklyData,
      subjectStats,
      recentBadges,
      overview: {
        totalSessions: overview?.total_sessions || 0,
        totalMinutes: overview?.total_minutes || 0,
        avgScore: Math.round(overview?.avg_score || 0),
        bestScore: overview?.best_score || 0,
      },
    },
  });
});

module.exports = router;
