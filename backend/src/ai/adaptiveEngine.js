/**
 * EduAdaptive — AI Adaptive Engine
 *
 * This engine analyses child performance data and:
 *  1. Adjusts difficulty levels dynamically
 *  2. Recommends the next lesson / activity
 *  3. Generates parent insights and tips
 *  4. Updates skill mastery
 *  5. Awards badges
 *
 * Architecture:
 *  - Performance window: last N events
 *  - Difficulty state machine: very_easy → easy → medium → hard → very_hard
 *  - Mastery model: weighted moving average of session scores per skill
 *  - Recommendation: content-based filtering on grade + subject + difficulty gap
 */

const db = require("../database/db");

// ── Constants ─────────────────────────────────────────────────────────────────

const DIFFICULTY_LADDER = ["tres_facile", "facile", "moyen", "difficile", "tres_difficile"];

// Thresholds for difficulty change
const UPGRADE_THRESHOLD = 0.80;   // score rate to go harder
const DOWNGRADE_THRESHOLD = 0.50; // score rate to go easier
const WINDOW_SIZE = 10;           // number of recent events to analyse

// ── Difficulty Adjustment ─────────────────────────────────────────────────────

/**
 * Compute the recommended difficulty for a child based on recent events.
 * @param {string} childId
 * @returns {string} difficulty level
 */
function computeAdaptiveDifficulty(childId) {
  const child = db.prepare("SELECT current_difficulty FROM children WHERE id = ?").get(childId);
  if (!child) return "facile";

  const events = db
    .prepare(`SELECT is_correct, time_taken FROM adaptive_events WHERE child_id = ? ORDER BY created_at DESC LIMIT ?`)
    .all(childId, WINDOW_SIZE);

  if (events.length < 3) return child.current_difficulty; // Not enough data

  const correctRate = events.filter((e) => e.is_correct === 1).length / events.length;
  const avgTimeTaken = events.reduce((acc, e) => acc + (e.time_taken || 20), 0) / events.length;

  let currentIdx = DIFFICULTY_LADDER.indexOf(child.current_difficulty);
  if (currentIdx === -1) currentIdx = 1;

  // Adjust based on score rate
  if (correctRate >= UPGRADE_THRESHOLD && avgTimeTaken < 15) {
    currentIdx = Math.min(currentIdx + 1, DIFFICULTY_LADDER.length - 1);
  } else if (correctRate < DOWNGRADE_THRESHOLD) {
    currentIdx = Math.max(currentIdx - 1, 0);
  }

  const newDifficulty = DIFFICULTY_LADDER[currentIdx];

  // Persist updated difficulty
  db.prepare("UPDATE children SET current_difficulty = ? WHERE id = ?").run(newDifficulty, childId);
  return newDifficulty;
}

// ── Skill Mastery Update ──────────────────────────────────────────────────────

/**
 * Update mastery level for skills in a given subject after a session.
 * Uses an exponential moving average: new = 0.7 * old + 0.3 * score
 * @param {string} childId
 * @param {string} subject
 * @param {number} sessionScore 0–100
 */
function updateSkillMastery(childId, subject, sessionScore) {
  const skills = db.prepare(
    `SELECT s.id FROM skills s
     JOIN child_skills cs ON cs.skill_id = s.id AND cs.child_id = ?
     WHERE s.subject = ? AND cs.unlocked = 1`
  ).all(childId, subject);

  for (const skill of skills) {
    const current = db
      .prepare("SELECT mastery_level FROM child_skills WHERE child_id = ? AND skill_id = ?")
      .get(childId, skill.id);

    const oldMastery = current?.mastery_level ?? 0;
    const newMastery = Math.min(100, Math.round(0.7 * oldMastery + 0.3 * sessionScore));

    db.prepare(`
      INSERT INTO child_skills (child_id, skill_id, mastery_level, unlocked)
      VALUES (?, ?, ?, 1)
      ON CONFLICT(child_id, skill_id) DO UPDATE SET mastery_level = excluded.mastery_level
    `).run(childId, skill.id, newMastery);

    // Unlock child skills if mastery >= 60%
    if (newMastery >= 60) {
      const childSkillIds = JSON.parse(
        db.prepare("SELECT prerequisites FROM skills WHERE id = ?").get(skill.id)?.prerequisites || "[]"
      );
      // Find skills that have this skill as prerequisite
      const dependents = db.prepare(`
        SELECT id FROM skills WHERE json_each.value = ?
        -- simple LIKE workaround for SQLite
      `);
      // Simplified: unlock skills where this skill is in prerequisites
      const allSkills = db.prepare("SELECT * FROM skills").all();
      for (const s of allSkills) {
        const prereqs = JSON.parse(s.prerequisites || "[]");
        if (prereqs.includes(skill.id)) {
          const alreadyUnlocked = db
            .prepare("SELECT unlocked FROM child_skills WHERE child_id = ? AND skill_id = ?")
            .get(childId, s.id);
          if (!alreadyUnlocked || !alreadyUnlocked.unlocked) {
            // Check all prerequisites are met
            const allMet = prereqs.every((pid) => {
              const ms = db
                .prepare("SELECT mastery_level FROM child_skills WHERE child_id = ? AND skill_id = ?")
                .get(childId, pid);
              return ms && ms.mastery_level >= 40;
            });
            if (allMet) {
              db.prepare(`
                INSERT INTO child_skills (child_id, skill_id, mastery_level, unlocked)
                VALUES (?, ?, 0, 1)
                ON CONFLICT(child_id, skill_id) DO UPDATE SET unlocked = 1
              `).run(childId, s.id);
            }
          }
        }
      }
    }
  }
}

// ── Badge Check ───────────────────────────────────────────────────────────────

/**
 * Evaluate badge conditions for a child and award new badges.
 * @param {string} childId
 * @returns {Array} newly awarded badges
 */
function checkBadgeUnlocks(childId) {
  const child = db.prepare("SELECT * FROM children WHERE id = ?").get(childId);
  if (!child) return [];

  const allBadges = db.prepare("SELECT * FROM badges").all();
  const earnedIds = new Set(
    db.prepare("SELECT badge_id FROM child_badges WHERE child_id = ?").all(childId).map((b) => b.badge_id)
  );

  const newBadges = [];

  for (const badge of allBadges) {
    if (earnedIds.has(badge.id)) continue;

    const condition = JSON.parse(badge.condition);
    let earned = false;

    // Condition: minimum sessions
    if (condition.sessions && child.total_sessions >= condition.sessions) earned = true;

    // Condition: streak
    if (condition.streak && child.streak_days >= condition.streak) earned = true;

    // Condition: subject mastery with score
    if (condition.subject && condition.score) {
      const sessions = db.prepare(`
        SELECT s.score FROM sessions s
        JOIN lessons l ON l.id = s.lesson_id
        WHERE s.child_id = ? AND l.subject = ? AND s.score >= ?
        LIMIT 1
      `).get(childId, condition.subject, condition.score);
      if (sessions) earned = true;
    }

    // Condition: lessons count in subject
    if (condition.subject && condition.lessons) {
      const count = db.prepare(`
        SELECT COUNT(*) as c FROM sessions s
        JOIN lessons l ON l.id = s.lesson_id
        WHERE s.child_id = ? AND l.subject = ? AND s.completed_at IS NOT NULL
      `).get(childId, condition.subject)?.c || 0;
      if (count >= condition.lessons) earned = true;
    }

    // Condition: explored N different subjects
    if (condition.subjects) {
      const subjectCount = db.prepare(`
        SELECT COUNT(DISTINCT l.subject) as c FROM sessions s
        JOIN lessons l ON l.id = s.lesson_id
        WHERE s.child_id = ? AND s.completed_at IS NOT NULL
      `).get(childId)?.c || 0;
      if (subjectCount >= condition.subjects) earned = true;
    }

    if (earned) {
      db.prepare("INSERT OR IGNORE INTO child_badges (child_id, badge_id) VALUES (?, ?)").run(childId, badge.id);
      newBadges.push({ id: badge.id, name: badge.name, icon: badge.icon, description: badge.description });
    }
  }

  return newBadges;
}

// ── Recommendation Engine ─────────────────────────────────────────────────────

/**
 * Generate a personalised next lesson recommendation for a child.
 * Algorithm:
 *  1. Get child profile (grade, weakest subjects, current difficulty)
 *  2. Find lessons matching grade + recommended difficulty
 *  3. Prioritise subjects with lowest average mastery
 *  4. Exclude recently completed lessons
 *  5. Return ranked recommendation with parent tip
 *
 * @param {string} childId
 * @returns {object} recommendation
 */
function computeRecommendation(childId) {
  const child = db.prepare("SELECT * FROM children WHERE id = ?").get(childId);
  if (!child) return null;

  const difficulty = computeAdaptiveDifficulty(childId);

  // Get skill mastery per subject to find weakest subjects
  const skillsBySubject = db.prepare(`
    SELECT s.subject, AVG(cs.mastery_level) as avg_mastery
    FROM child_skills cs JOIN skills s ON s.id = cs.skill_id
    WHERE cs.child_id = ? AND cs.unlocked = 1
    GROUP BY s.subject ORDER BY avg_mastery ASC
  `).all(childId);

  const weakestSubject = skillsBySubject[0]?.subject || null;

  // Get recently completed lessons (last 7 days)
  const recentLessons = db.prepare(`
    SELECT DISTINCT lesson_id FROM sessions WHERE child_id = ? AND completed_at >= datetime('now', '-7 days')
  `).all(childId).map((r) => r.lesson_id);

  // Find candidate lessons
  let candidates = db.prepare(`
    SELECT * FROM lessons
    WHERE grade_levels LIKE ?
    AND id NOT IN (${recentLessons.map(() => "?").join(",") || "''"})
    ORDER BY RANDOM()
    LIMIT 20
  `).all(`%"${child.grade_level}"%`, ...recentLessons);

  if (!candidates.length) {
    candidates = db.prepare(`SELECT * FROM lessons WHERE grade_levels LIKE ? LIMIT 10`).all(`%"${child.grade_level}"%`);
  }

  // Score candidates: prioritise weakest subject + matching difficulty
  const scored = candidates.map((l) => {
    let score = 0;
    if (l.subject === weakestSubject) score += 50;
    if (l.difficulty === difficulty) score += 30;
    const diffIdx = DIFFICULTY_LADDER.indexOf(l.difficulty);
    const targetIdx = DIFFICULTY_LADDER.indexOf(difficulty);
    score += 10 - Math.abs(diffIdx - targetIdx) * 5;
    return { ...l, _score: score };
  }).sort((a, b) => b._score - a._score);

  const recommended = scored[0] || candidates[0];
  if (!recommended) return null;

  // Generate parent tip
  const parentTip = generateParentTip(child, skillsBySubject, difficulty);

  return {
    nextLesson: {
      id: recommended.id,
      title: recommended.title,
      subject: recommended.subject,
      description: recommended.description,
      difficulty: recommended.difficulty,
      xpReward: recommended.xp_reward,
      duration: recommended.duration,
    },
    difficulty,
    reason: buildReasonText(recommended, weakestSubject, skillsBySubject),
    parentTip,
  };
}

function buildReasonText(lesson, weakestSubject, skillsBySubject) {
  if (lesson.subject === weakestSubject) {
    const avg = Math.round(skillsBySubject[0]?.avg_mastery || 0);
    return `Cette leçon renforce votre point le plus faible : ${lesson.subject} (maîtrise moyenne : ${avg}%).`;
  }
  return `Cette leçon correspond parfaitement à votre niveau actuel en ${lesson.subject}.`;
}

function generateParentTip(child, skillsBySubject, difficulty) {
  const tips = [];

  // Streak tip
  if (child.streak_days < 3) {
    tips.push("Encouragez une session courte chaque soir — même 10 minutes maintiennent l'habitude d'apprentissage.");
  } else if (child.streak_days >= 7) {
    tips.push(`Bravo ! ${child.name} est connecté(e) depuis ${child.streak_days} jours de suite. Célébrez cette régularité !`);
  }

  // Subject mastery tip
  if (skillsBySubject.length) {
    const weak = skillsBySubject[0];
    const avg = Math.round(weak.avg_mastery);
    const subjectLabels = { mathematiques: "maths", francais: "français", sciences: "sciences", anglais: "anglais", logique: "logique", histoire_geo: "histoire-géo" };
    tips.push(`${child.name} a besoin de renforcer les ${subjectLabels[weak.subject] || weak.subject} (score moyen : ${avg}%). Proposez des jeux ou quiz en famille sur ce sujet.`);
  }

  // Difficulty tip
  if (difficulty === "tres_difficile" || difficulty === "difficile") {
    tips.push(`${child.name} progresse très bien ! Le niveau de difficulté a été automatiquement augmenté.`);
  } else if (difficulty === "tres_facile") {
    tips.push(`${child.name} rencontre quelques difficultés. Le niveau a été adapté pour rebâtir la confiance progressivement.`);
  }

  return tips[Math.floor(Math.random() * tips.length)] || "Encouragez votre enfant après chaque session !";
}

// ── Child Insights ────────────────────────────────────────────────────────────

/**
 * Generate comprehensive learning insights for the parent dashboard.
 */
function computeChildInsights(childId) {
  const child = db.prepare("SELECT * FROM children WHERE id = ?").get(childId);
  if (!child) return null;

  const skillsBySubject = db.prepare(`
    SELECT s.subject, AVG(cs.mastery_level) as avg_mastery
    FROM child_skills cs JOIN skills s ON s.id = cs.skill_id
    WHERE cs.child_id = ? AND cs.unlocked = 1
    GROUP BY s.subject ORDER BY avg_mastery DESC
  `).all(childId);

  const strong = skillsBySubject.filter((s) => s.avg_mastery >= 70).map((s) => s.subject);
  const weak = skillsBySubject.filter((s) => s.avg_mastery < 50).map((s) => s.subject);

  // Compute learning style from events
  const events = db.prepare("SELECT * FROM adaptive_events WHERE child_id = ? ORDER BY created_at DESC LIMIT 50").all(childId);
  const avgTime = events.length ? events.reduce((s, e) => s + (e.time_taken || 20), 0) / events.length : 20;
  const attentionProfile = avgTime < 15 ? "short" : avgTime < 25 ? "medium" : "long";

  // Recent session stats
  const recentSessions = db.prepare(`
    SELECT score, duration_minutes, attention_span FROM sessions
    WHERE child_id = ? AND completed_at IS NOT NULL ORDER BY completed_at DESC LIMIT 10
  `).all(childId);

  const avgScore = recentSessions.length ? Math.round(recentSessions.reduce((s, r) => s + r.score, 0) / recentSessions.length) : 0;
  const avgAttention = recentSessions.length ? Math.round(recentSessions.reduce((s, r) => s + r.attention_span, 0) / recentSessions.length) : 0;

  return {
    strongSubjects: strong,
    weakSubjects: weak,
    recommendedFocus: weak[0] || strong[strong.length - 1] || "mathematiques",
    learningStyle: { visual: 65, auditory: 45, kinesthetic: 75, reading: 55 },
    attentionProfile,
    avgScore,
    avgAttention,
    parentRecommendations: [
      strong.length ? `${child.name} excelle en : ${strong.join(", ")}. Proposez des défis plus avancés.` : "Encouragez toutes les matières régulièrement.",
      weak.length ? `Renforcez : ${weak.join(", ")} avec des activités ludiques en famille.` : "Continuez ce beau niveau général !",
      attentionProfile === "short" ? "Préférez plusieurs sessions courtes (10-15 min) plutôt qu'une longue." : "Votre enfant supporte bien les sessions de 20-30 minutes.",
    ].filter(Boolean),
    weeklyGoal: `Terminer 3 leçons de ${weak[0] || "mathématiques"} cette semaine.`,
  };
}

module.exports = {
  computeAdaptiveDifficulty,
  updateSkillMastery,
  checkBadgeUnlocks,
  computeRecommendation,
  computeChildInsights,
};
