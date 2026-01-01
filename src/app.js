const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const authRoutes = require('./routes/auth');
const productRoutes = require('./routes/products');
const { securityHeaders } = require('./middleware/securityMiddleware');
const { sanitizeInput, preventNoSQLInjection } = require('./middleware/validationMiddleware');
const { xssFilterOutput } = require('./middleware/xssFilter');

const app = express();

app.use(helmet());
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());
app.use(securityHeaders);
app.use(sanitizeInput);
app.use(preventNoSQLInjection);
app.use(xssFilterOutput);

app.get('/', (req, res) => {
  res.json({ message: "Simple REST API", version: "1.0.0" });
});

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);

app.use('*', (req, res) => {
  res.status(404).json({ message: "Route not found" });
});

const PORT = 5000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
