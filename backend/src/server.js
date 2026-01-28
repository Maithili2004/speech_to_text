const express = require('express');
const cors = require('cors');
const path = require('path');
const config = require('./config');
const routes = require('./routes');
const { errorHandler, notFoundHandler } = require('./middleware/errorHandler');

// Initialize Express app
const app = express();

// ===================
// Middleware
// ===================

// CORS configuration
app.use(cors({
  origin: config.frontendUrl,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// Body parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded files statically (for development)
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// ===================
// Routes
// ===================

// API routes
app.use('/api', routes);

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Speech-to-Text API Server',
    version: '1.0.0',
    endpoints: {
      health: '/api/health',
      auth: {
        register: 'POST /api/auth/register',
        login: 'POST /api/auth/login',
        logout: 'POST /api/auth/logout',
        me: 'GET /api/auth/me',
      },
      transcriptions: {
        upload: 'POST /api/transcriptions/upload',
        list: 'GET /api/transcriptions',
        get: 'GET /api/transcriptions/:id',
        delete: 'DELETE /api/transcriptions/:id',
      },
    },
  });
});

// ===================
// Error Handling
// ===================

// 404 handler
app.use(notFoundHandler);

// Global error handler
app.use(errorHandler);

// ===================
// Start Server
// ===================

const PORT = config.port;

app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════════════════════════╗
║                                                            ║
║   🎙️  Speech-to-Text API Server                           ║
║                                                            ║
║   Environment: ${config.nodeEnv.padEnd(40)}║
║   Server running on: http://localhost:${PORT}                 ║
║                                                            ║
║   API Endpoints:                                           ║
║   • Health Check: GET /api/health                          ║
║   • Auth: POST /api/auth/register, /login, /logout         ║
║   • Upload: POST /api/transcriptions/upload                ║
║   • List: GET /api/transcriptions                          ║
║                                                            ║
╚════════════════════════════════════════════════════════════╝
  `);
});

module.exports = app;
