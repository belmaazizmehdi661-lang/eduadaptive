const jwt = require("jsonwebtoken");
const db = require("../database/db");

const JWT_SECRET = process.env.JWT_SECRET || "eduadaptive-secret-2025";

/**
 * Verify JWT token and attach user to request
 */
const authenticate = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) {
    return res.status(401).json({ success: false, message: "Token manquant" });
  }

  const token = authHeader.slice(7);
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    const user = db.prepare("SELECT id, email, name, role FROM users WHERE id = ?").get(payload.userId);
    if (!user) return res.status(401).json({ success: false, message: "Utilisateur introuvable" });
    req.user = user;
    next();
  } catch {
    return res.status(401).json({ success: false, message: "Token invalide" });
  }
};

/**
 * Require a specific role
 */
const requireRole = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user?.role)) {
    return res.status(403).json({ success: false, message: "Accès refusé" });
  }
  next();
};

module.exports = { authenticate, requireRole, JWT_SECRET };
