const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const taskRoutes = require('./routes/taskRoutes');
const { notFound, errorHandler } = require('./middleware/errorHandler');

// Load environment variables from server/.env
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Allowed frontend origins (supports Vite default port and optional env override)
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

// Core middleware
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests without an Origin header (e.g., Postman, curl) and configured origins
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(null, false);
    },
  })
);
app.use(express.json());

// Lightweight request logger for development visibility
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    if (process.env.NODE_ENV !== 'test') {
      console.log(`${req.method} ${req.originalUrl} -> ${res.statusCode} (${duration}ms)`);
    }
  });
  next();
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'StudyMate API is running',
    timestamp: new Date().toISOString(),
  });
});

// Task REST API routes
app.use('/api/tasks', taskRoutes);

// 404 handler and centralized error handler
app.use(notFound);
app.use(errorHandler);

// Connect to MongoDB first, then start listening for HTTP requests
const startServer = async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`StudyMate server running on http://localhost:${PORT}`);
  });
};

startServer();
