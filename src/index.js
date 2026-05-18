require('dotenv').config();
const express = require('express');
const { apiKeyAuth } = require('./middleware/auth');
const socialRoutes = require('./routes/social');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

app.get('/health', (req, res) => res.json({ status: 'ok' }));

app.use('/api/social', apiKeyAuth, socialRoutes);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`Social media API running on port ${PORT}`);
});

module.exports = app;
