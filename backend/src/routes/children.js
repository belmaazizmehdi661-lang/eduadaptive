const express = require("express");
const { v4: uuid } = require("uuid");
const { body, validationResult } = require("express-validator");
const db = require("../database/db");
const { authenticate } = require("../middleware/auth");

const router = express.Router();

const formatChild = (row) => ({
  id: row.id,
  parentId: row.parent_id,
  name: row.name,
  avatar: row.avatar,
  age: row.age,
  gradeLevel: row.grade_level,
  ageGroup: row.age_group,
  xp: row.xp,
  level: row.level,
  streakDays: row.streak_days,
  lastActive: row.last_active,
  totalSessions: row.total_sessions,
  totalTimeMinutes: row.total_time_minutes,
  currentDifficulty: row.current_difficulty,
  badges: db.prepare(`
    SELECT b.*, cb.earned_at FROM badges b
    JOIN child_badges cb ON cb.badge_id = b.id
    WHERE cb.child_id = ?
  `).all(row.id).map((b) => ({
    id: b.id, name: b.name, description: b.description, icon: b.icon, color: b.color, category: b.category, earnedAt: b.earned_at,
  })),
});

// ── GET /api/children ─────────────────────────────────────────────────────
router.get("/", authenticate, (req, res) => {
  const { parentId } = req.query;
  const pid = parentId || req.user.id;
  const rows = db.prepare("SELECT * FROM children WHERE parent_id = ? ORDER BY created_at").all(pid);
  res.json({ success: true, data: rows.map(formatChild) });
});

// ── GET /api/children/:id ─────────────────────────────────────────────────
router.get("/:id", authenticate, (req, res) => {
  const row = db.prepare("SELECT * FROM children WHERE id = ?").get(req.params.id);
  if (!row) return res.status(404).json({ success: false, message: "Profil introuvable" });
  res.json({ success: true, data: formatChild(row) });
});

// ── POST /api/children ────────────────────────────────────────────────────
router.post(
  "/",
  authenticate,
  [
    body("name").trim().notEmpty(),
    body("age").isInt({ min: 3, max: 18 }),
    body("gradeLevel").notEmpty(),
  ],
  (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty())
      return res.status(400).json({ success: false, message: errors.array()[0].msg });

    const { name, age, gradeLevel, avatar = "🦁" } = req.body;
    const ageGroup =
      age <= 6 ? "maternelle" : age <= 11 ? "primaire" : age <= 15 ? "college" : "lycee";

    const id = uuid();
    db.prepare(`
      INSERT INTO children (id, parent_id, name, avatar, age, grade_level, age_group)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(id, req.user.id, name, avatar, age, gradeLevel, ageGroup);

    // Unlock initial skills for this ageGroup
    const initialSkills = db.prepare("SELECT id FROM skills WHERE prerequisites = '[]'").all();
    const insertCs = db.prepare("INSERT OR IGNORE INTO child_skills (child_id, skill_id, mastery_level, unlocked) VALUES (?, ?, 0, 1)");
    for (const s of initialSkills) insertCs.run(id, s.id);

    const row = db.prepare("SELECT * FROM children WHERE id = ?").get(id);
    res.status(201).json({ success: true, data: formatChild(row) });
  }
);

// ── PATCH /api/children/:id ───────────────────────────────────────────────
router.patch("/:id", authenticate, (req, res) => {
  const child = db.prepare("SELECT * FROM children WHERE id = ?").get(req.params.id);
  if (!child) return res.status(404).json({ success: false, message: "Introuvable" });

  const allowed = ["name", "avatar", "age", "grade_level"];
  const fields = Object.keys(req.body).filter((k) => allowed.includes(k) || allowed.includes(toSnake(k)));
  if (!fields.length) return res.status(400).json({ success: false, message: "Aucun champ modifiable" });

  const set = fields.map((f) => `${toSnake(f)} = ?`).join(", ");
  const vals = fields.map((f) => req.body[f]);
  db.prepare(`UPDATE children SET ${set} WHERE id = ?`).run(...vals, req.params.id);

  const updated = db.prepare("SELECT * FROM children WHERE id = ?").get(req.params.id);
  res.json({ success: true, data: formatChild(updated) });
});

// ── DELETE /api/children/:id ──────────────────────────────────────────────
router.delete("/:id", authenticate, (req, res) => {
  db.prepare("DELETE FROM children WHERE id = ?").run(req.params.id);
  res.json({ success: true, message: "Profil supprimé" });
});

const toSnake = (s) => s.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`);

module.exports = router;
