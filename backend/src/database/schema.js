/**
 * SQLite schema for EduAdaptive
 * All tables with their relationships
 */
const createTables = (db) => {
  db.exec(`
    PRAGMA journal_mode=WAL;
    PRAGMA foreign_keys=ON;

    -- ── Users (parents) ──────────────────────────────────────────────────
    CREATE TABLE IF NOT EXISTS users (
      id          TEXT PRIMARY KEY,
      email       TEXT NOT NULL UNIQUE,
      password    TEXT NOT NULL,
      name        TEXT NOT NULL,
      role        TEXT NOT NULL CHECK(role IN ('parent','child')),
      created_at  TEXT NOT NULL DEFAULT (datetime('now'))
    );

    -- ── Child Profiles ────────────────────────────────────────────────────
    CREATE TABLE IF NOT EXISTS children (
      id                   TEXT PRIMARY KEY,
      parent_id            TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      name                 TEXT NOT NULL,
      avatar               TEXT NOT NULL DEFAULT '🦁',
      age                  INTEGER NOT NULL,
      grade_level          TEXT NOT NULL,
      age_group            TEXT NOT NULL,
      xp                   INTEGER NOT NULL DEFAULT 0,
      level                INTEGER NOT NULL DEFAULT 1,
      streak_days          INTEGER NOT NULL DEFAULT 0,
      last_active          TEXT,
      total_sessions       INTEGER NOT NULL DEFAULT 0,
      total_time_minutes   INTEGER NOT NULL DEFAULT 0,
      current_difficulty   TEXT NOT NULL DEFAULT 'facile',
      learning_style_visual      INTEGER DEFAULT 50,
      learning_style_auditory    INTEGER DEFAULT 50,
      learning_style_kinesthetic INTEGER DEFAULT 50,
      created_at           TEXT NOT NULL DEFAULT (datetime('now'))
    );

    -- ── Lessons ───────────────────────────────────────────────────────────
    CREATE TABLE IF NOT EXISTS lessons (
      id          TEXT PRIMARY KEY,
      title       TEXT NOT NULL,
      subject     TEXT NOT NULL,
      grade_levels TEXT NOT NULL, -- JSON array
      age_group   TEXT NOT NULL,
      duration    INTEGER NOT NULL DEFAULT 15,
      video_url   TEXT,
      thumbnail   TEXT,
      description TEXT,
      objectives  TEXT,          -- JSON array
      difficulty  TEXT NOT NULL DEFAULT 'facile',
      xp_reward   INTEGER NOT NULL DEFAULT 50,
      created_at  TEXT NOT NULL DEFAULT (datetime('now'))
    );

    -- ── Activities ────────────────────────────────────────────────────────
    CREATE TABLE IF NOT EXISTS activities (
      id          TEXT PRIMARY KEY,
      lesson_id   TEXT NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
      type        TEXT NOT NULL,
      title       TEXT NOT NULL,
      description TEXT,
      content     TEXT NOT NULL, -- JSON
      difficulty  TEXT NOT NULL DEFAULT 'facile',
      xp_reward   INTEGER NOT NULL DEFAULT 20,
      time_limit  INTEGER
    );

    -- ── Sessions ──────────────────────────────────────────────────────────
    CREATE TABLE IF NOT EXISTS sessions (
      id                    TEXT PRIMARY KEY,
      child_id              TEXT NOT NULL REFERENCES children(id) ON DELETE CASCADE,
      lesson_id             TEXT NOT NULL REFERENCES lessons(id),
      started_at            TEXT NOT NULL DEFAULT (datetime('now')),
      completed_at          TEXT,
      duration_minutes      INTEGER DEFAULT 0,
      activities_completed  INTEGER DEFAULT 0,
      activities_total      INTEGER DEFAULT 0,
      score                 INTEGER DEFAULT 0,
      xp_earned             INTEGER DEFAULT 0,
      attention_span        INTEGER DEFAULT 100,
      adaptive_level        TEXT DEFAULT 'facile'
    );

    -- ── Skills ────────────────────────────────────────────────────────────
    CREATE TABLE IF NOT EXISTS skills (
      id            TEXT PRIMARY KEY,
      subject       TEXT NOT NULL,
      name          TEXT NOT NULL,
      description   TEXT,
      icon          TEXT DEFAULT '📚',
      color         TEXT DEFAULT '#6366f1',
      prerequisites TEXT DEFAULT '[]' -- JSON array of skill ids
    );

    -- ── Child Skills (progress per skill) ────────────────────────────────
    CREATE TABLE IF NOT EXISTS child_skills (
      child_id      TEXT NOT NULL REFERENCES children(id) ON DELETE CASCADE,
      skill_id      TEXT NOT NULL REFERENCES skills(id) ON DELETE CASCADE,
      mastery_level INTEGER NOT NULL DEFAULT 0,
      unlocked      INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (child_id, skill_id)
    );

    -- ── Badges ────────────────────────────────────────────────────────────
    CREATE TABLE IF NOT EXISTS badges (
      id          TEXT PRIMARY KEY,
      name        TEXT NOT NULL,
      description TEXT,
      icon        TEXT NOT NULL,
      color       TEXT NOT NULL,
      category    TEXT NOT NULL,
      condition   TEXT NOT NULL -- JSON condition descriptor
    );

    -- ── Child Badges (earned) ─────────────────────────────────────────────
    CREATE TABLE IF NOT EXISTS child_badges (
      child_id  TEXT NOT NULL REFERENCES children(id) ON DELETE CASCADE,
      badge_id  TEXT NOT NULL REFERENCES badges(id) ON DELETE CASCADE,
      earned_at TEXT NOT NULL DEFAULT (datetime('now')),
      PRIMARY KEY (child_id, badge_id)
    );

    -- ── Adaptive Events (AI training data) ────────────────────────────────
    CREATE TABLE IF NOT EXISTS adaptive_events (
      id          TEXT PRIMARY KEY,
      child_id    TEXT NOT NULL REFERENCES children(id) ON DELETE CASCADE,
      activity_id TEXT,
      event_type  TEXT NOT NULL, -- 'answer', 'hint_used', 'timeout', 'skip'
      is_correct  INTEGER,
      time_taken  INTEGER,       -- seconds
      difficulty  TEXT,
      created_at  TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
};

module.exports = { createTables };
