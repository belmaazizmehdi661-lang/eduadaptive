const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { v4: uuid } = require("uuid");
const { body, validationResult } = require("express-validator");
const db = require("../database/db");
const { authenticate, JWT_SECRET } = require("../middleware/auth");

const router = express.Router();

const makeToken = (userId) =>
  jwt.sign({ userId }, JWT_SECRET, { expiresIn: "7d" });

// ── POST /api/auth/register ────────────────────────────────────────────────
router.post(
  "/register",
  [
    body("email").isEmail().normalizeEmail(),
    body("password").isLength({ min: 8 }),
    body("name").trim().notEmpty(),
    body("role").isIn(["parent", "child"]),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty())
      return res.status(400).json({ success: false, message: errors.array()[0].msg });

    const { email, password, name, role } = req.body;

    const existing = db.prepare("SELECT id FROM users WHERE email = ?").get(email);
    if (existing) return res.status(409).json({ success: false, message: "Email déjà utilisé" });

    const hashedPwd = await bcrypt.hash(password, 10);
    const id = uuid();
    db.prepare("INSERT INTO users (id, email, password, name, role) VALUES (?, ?, ?, ?, ?)").run(id, email, hashedPwd, name, role);

    const user = { id, email, name, role };
    const token = makeToken(id);
    res.status(201).json({ success: true, data: { user, token } });
  }
);

// ── POST /api/auth/login ───────────────────────────────────────────────────
router.post(
  "/login",
  [body("email").isEmail().normalizeEmail(), body("password").notEmpty()],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty())
      return res.status(400).json({ success: false, message: "Données invalides" });

    const { email, password } = req.body;
    const user = db.prepare("SELECT * FROM users WHERE email = ?").get(email);
    if (!user) return res.status(401).json({ success: false, message: "Email ou mot de passe incorrect" });

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(401).json({ success: false, message: "Email ou mot de passe incorrect" });

    const { password: _, ...safeUser } = user;
    const token = makeToken(user.id);
    res.json({ success: true, data: { user: safeUser, token } });
  }
);

// ── GET /api/auth/me ───────────────────────────────────────────────────────
router.get("/me", authenticate, (req, res) => {
  res.json({ success: true, data: req.user });
});

module.exports = router;
