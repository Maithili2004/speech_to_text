const express = require('express');
const authRoutes = require('./auth');
const transcriptionRoutes = require('./transcriptions');

const router = express.Router();

// Health check endpoint
router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'API is running',
    timestamp: new Date().toISOString(),
  });
});

// Mount routes
router.use('/auth', authRoutes);
router.use('/transcriptions', transcriptionRoutes);

module.exports = router;
