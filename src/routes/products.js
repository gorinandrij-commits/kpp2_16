const express = require('express');
const router = express.Router();

const userModel = require('../data/users');
const productModel = require('../data/products');

// middleware auth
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

// GET all products
router.get('/', (req, res) => {
  const data = productModel.getAll(req.query);
  res.json(data);
});

// GET product by id
router.get('/:id', (req, res) => {
  const product = productModel.findById(req.params.id);
  if (!product)
    return res.status(404).json({ message: "Не знайдено" });

  res.json(product);
});

// CREATE product
router.post('/', authenticateToken, (req, res) => {
  const { name, description, price, category, quantity } = req.body;

  if (!name || !description || !price || !category)
    return res.status(400).json({ message: "Заповніть всі поля" });

  const newProduct = productModel.create({
    name,
    description,
    price: parseFloat(price),
    category,
    quantity: quantity || 0,
    inStock: quantity > 0,
    createdBy: req.user.id
  });

  res.status(201).json(newProduct);
});

// UPDATE
router.put('/:id', authenticateToken, (req, res) => {
  const p = productModel.findById(req.params.id);

  if (!p) return res.status(404).json({ message: "Не знайдено" });

  if (p.createdBy !== req.user.id && req.user.role !== "admin")
    return res.status(403).json({ message: "Заборонено" });

  const updated = productModel.update(req.params.id, req.body);
  res.json(updated);
});

// DELETE
router.delete('/:id', authenticateToken, (req, res) => {
  const p = productModel.findById(req.params.id);

  if (!p) return res.status(404).json({ message: "Не знайдено" });

  if (p.createdBy !== req.user.id && req.user.role !== "admin")
    return res.status(403).json({ message: "Заборонено" });

  productModel.delete(req.params.id);
  res.json({ message: "Видалено" });
});

// MY PRODUCTS
router.get('/user/my-products', authenticateToken, (req, res) => {
  const list = productModel.getByUser(req.user.id);
  res.json(list);
});

module.exports = router;
