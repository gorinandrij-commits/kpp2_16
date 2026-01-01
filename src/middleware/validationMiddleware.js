const { body, param, query, validationResult } = require('express-validator');
const validator = require('validator');

/* ---------------- VALIDATION HANDLER ------------------- */
const validateRequest = (validations) => {
  return async (req, res, next) => {
    await Promise.all(validations.map(v => v.run(req)));

    const errors = validationResult(req);
    if (errors.isEmpty()) return next();

    const extracted = errors.array().map(err => ({
      field: err.param,
      message: err.msg,
      location: err.location
    }));

    return res.status(400).json({
      success: false,
      message: "Помилка валідації",
      errors: extracted
    });
  };
};

/* ---------------- USER REGISTRATION VALIDATION ------------------- */
const registerValidation = [
  body('username')
    .trim()
    .escape()
    .notEmpty().withMessage("Ім'я користувача обов'язкове")
    .isLength({ min: 3, max: 30 }).withMessage("Ім'я має бути від 3 до 30 символів")
    .matches(/^[a-zA-Z0-9_]+$/).withMessage("Дозволені тільки літери, цифри та _"),

  body('email')
    .trim()
    .normalizeEmail()
    .isEmail().withMessage("Некоректний email")
    .customSanitizer(e => e.toLowerCase()),

  body('password')
    .isLength({ min: 8 }).withMessage("Мінімум 8 символів")
    .matches(/[A-Z]/).withMessage("Має містити велику літеру")
    .matches(/[a-z]/).withMessage("Має містити малу літеру")
    .matches(/[0-9]/).withMessage("Має містити цифру")
    .matches(/[!@#$%^&*(),.?":{}|<>]/).withMessage("Має містити спецсимвол")
];

/* ---------------- PRODUCT VALIDATION ------------------- */
const productValidation = [
  body('name')
    .trim().escape()
    .notEmpty().withMessage("Назва обов'язкова")
    .isLength({ max: 100 }).withMessage("Максимум 100 символів"),

  body('description')
    .trim().escape()
    .notEmpty().withMessage("Опис обов'язковий")
    .isLength({ max: 500 }).withMessage("Максимум 500 символів"),

  body('price')
    .isFloat({ min: 0 }).withMessage("Ціна має бути додатною")
    .toFloat(),

  body('category')
    .isIn(['electronics', 'clothing', 'books', 'food', 'other'])
    .withMessage("Невірна категорія"),

  body('quantity')
    .optional()
    .isInt({ min: 0 }).withMessage("Кількість не може бути відʼємною")
    .toInt()
];

/* ---------------- SANITIZATION ------------------- */
const sanitizeInput = (req, res, next) => {
  const sanitizeObject = (obj) => {
    if (!obj || typeof obj !== "object") return obj;

    for (const key in obj) {
      const value = obj[key];
      if (typeof value === "string") {
        obj[key] = validator.escape(value);
        obj[key] = obj[key].replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "");
      } else if (typeof value === "object") {
        sanitizeObject(value);
      }
    }
  };

  sanitizeObject(req.body);
  sanitizeObject(req.query);
  sanitizeObject(req.params);

  next();
};

/* ---------------- NoSQL INJECTION PREVENTION ------------------- */
const preventNoSQLInjection = (req, res, next) => {
  const check = (obj) => {
    if (!obj || typeof obj !== "object") return;

    for (const key in obj) {
      const value = obj[key];

      if (typeof value === "string") {
        if (value.includes("$")) {
          return res.status(400).json({
            success: false,
            message: "Потенційно небезпечний запит"
          });
        }
      } else if (typeof value === "object") {
        check(value);
      }
    }
  };

  check(req.body);
  check(req.query);

  next();
};

module.exports = {
  validateRequest,
  registerValidation,
  productValidation,
  sanitizeInput,
  preventNoSQLInjection
};
