require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./src/config/db');
const { notFound, errorHandler } = require('./src/middleware/error');

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL || '*' }));
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (req, res) =>
  res.json({ success: true, message: 'GharSe API is running', data: { time: new Date() } })
);

app.use('/api/auth', require('./src/routes/authRoutes'));
app.use('/api/meals', require('./src/routes/mealRoutes'));
app.use('/api/cooks', require('./src/routes/cookPublicRoutes'));
app.use('/api/orders', require('./src/routes/orderRoutes'));
app.use('/api/cook', require('./src/routes/cookRoutes'));
app.use('/api/admin', require('./src/routes/adminRoutes'));

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

if (require.main === module) {
  connectDB().then(async () => {
    await require('./src/utils/rollover').rollOverRecurringMeals();
    app.listen(PORT, () => console.log(`GharSe API listening on http://localhost:${PORT}`));
  });
}

module.exports = app;
