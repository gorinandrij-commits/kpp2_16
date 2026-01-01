const express = require('express');
const router = express.Router();
const userModel = require('../data/users');

// Підключаємо middleware
const {
  sanitizeInput,
  preventNoSQLInjection,
  validateRequest,
  registerValidation
} = require('../middleware/validationMiddleware');

// Генератор токена
const generateToken = (id) => `fake-token-${id}-${Date.now()}`;

// Middleware для токена
const authenticateToken = (req, res, next) => {
  const header = req.headers.authorization;
  const token = header && header.split(" ")[1];

  if (!token)
    return res.status(401).json({ message: "Немає токена" });

  const user = userModel.verifyToken(token);
  if (!user)
    return res.status(401).json({ message: "Невірний токен" });

  req.user = user;
  next();
};

/* ---------------- REGISTER ---------------- */
router.post(
  '/register',
  sanitizeInput,
  preventNoSQLInjection,
  validateRequest(registerValidation),   // ДОДАНО
  (req, res) => {
    const { username, email, password } = req.body;

    if (userModel.findByEmail(email))
      return res.status(400).json({ message: "Email вже використовується" });

    const user = userModel.create({ username, email, password });
    const token = generateToken(user.id);
    userModel.saveToken(user.id, token);

    res.status(201).json({ user, token });
  }
);

/* ---------------- LOGIN ---------------- */
router.post(
  '/login',
  sanitizeInput,
  preventNoSQLInjection,
  (req, res) => {
    const { email, password } = req.body;

    const user = userModel.findByEmail(email);
    if (!user || !userModel.checkPassword(user, password))
      return res.status(401).json({ message: "Невірні дані" });

    const token = generateToken(user.id);
    userModel.saveToken(user.id, token);

    const { password: _, ...clean } = user;

    res.json({ user: clean, token });
  }
);

/* ---------------- PROFILE ---------------- */
router.get(
  '/profile',
  authenticateToken,
  (req, res) => res.json({ user: req.user })
);

/* ---------------- USERS (admin only) ---------------- */
router.get(
  '/users',
  authenticateToken,
  (req, res) => {
    if (req.user.role !== "admin")
      return res.status(403).json({ message: "Доступ заборонено" });

    res.json(userModel.getAll());
  }
);

module.exports = router;
