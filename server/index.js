import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import authRoutes from './routes/auth.js';
import classroomRoutes from './routes/classroom.js';
import filesRoutes from './routes/files.js';

const app = express();
const PORT = process.env.PORT || 5000;

// CORS configuration
const corsOrigin = process.env.CORS_ORIGIN || '*';
app.use(cors({
  origin: corsOrigin === '*' ? '*' : corsOrigin.split(',').map(s => s.trim()),
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'If-Unmodified-Since']
}));

// Body parsing with capacity for large documents
app.use(express.json({ limit: '16mb' }));
app.use(express.urlencoded({ extended: true, limit: '16mb' }));

// Health check endpoints for Render and uptime monitoring
app.get(['/health', '/api/health'], (req, res) => {
  const dbState = mongoose.connection.readyState;
  const dbStatusMap = { 0: 'disconnected', 1: 'connected', 2: 'connecting', 3: 'disconnecting' };
  
  res.status(200).json({
    status: 'ok',
    uptime: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
    database: dbStatusMap[dbState] || 'unknown'
  });
});

// Mount API routes
app.use('/api/auth', authRoutes);
app.use('/api/classroom', classroomRoutes);
app.use('/api/files', filesRoutes);

// Catch 404 for unknown API routes
app.use('/api/*', (req, res) => {
  res.status(404).json({ error: `Cannot ${req.method} ${req.originalUrl}` });
});

// Root welcome message
app.get('/', (req, res) => {
  res.json({
    name: 'OpenTutor Server API',
    description: 'MongoDB persistence backend for OpenTutor homeschool platform',
    version: '1.0.0',
    endpoints: {
      health: '/api/health',
      auth: '/api/auth',
      classroom: '/api/classroom',
      files: '/api/files'
    }
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('[Unhandled Server Error]:', err);
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error.'
  });
});

// Connect to MongoDB and start HTTP server
async function startServer() {
  await connectDB();
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[OpenTutor Server] Running on http://0.0.0.0:${PORT}`);
    console.log(`[OpenTutor Server] Health check available at http://0.0.0.0:${PORT}/api/health`);
  });
}

startServer();
