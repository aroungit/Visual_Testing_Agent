// Load environment variables FIRST before any other imports
import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import uploadRoutes from './routes/upload.routes';
import analysisRoutes from './routes/analysis.routes';
import reportsRoutes from './routes/reports.routes';
import { errorHandler, notFoundHandler } from './middleware/error-handler.middleware';
import { FileStorageService } from './utils/file-storage';

const app = express();
const PORT = process.env.PORT || 3000;
const CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:5173';
const API_VERSION = process.env.API_VERSION || 'v1';

// Initialize storage directories
FileStorageService.initializeDirectories().catch((error) => {
  console.error('Failed to initialize storage:', error);
  process.exit(1);
});

// Middleware
app.use(cors({ origin: CORS_ORIGIN }));
app.use(express.json());

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API routes
app.get(`/api/${API_VERSION}`, (req, res) => {
  res.json({ 
    message: 'Visual QA API', 
    version: API_VERSION,
    endpoints: {
      upload: `/api/${API_VERSION}/upload`,
      analyze: `/api/${API_VERSION}/analyze`,
      reports: `/api/${API_VERSION}/reports`,
    }
  });
});

app.use(`/api/${API_VERSION}/upload`, uploadRoutes);
app.use(`/api/${API_VERSION}/analyze`, analysisRoutes);
app.use(`/api/${API_VERSION}/reports`, reportsRoutes);

// Error handling
app.use(notFoundHandler);
app.use(errorHandler);

// Start server
app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
  console.log(`📝 API Version: ${API_VERSION}`);
  console.log(`🔐 CORS Origin: ${CORS_ORIGIN}`);
  console.log(`📁 Upload Directory: ${process.env.UPLOAD_DIR || './uploads'}`);
  console.log(`📄 Reports Directory: ${process.env.REPORTS_DIR || './reports'}`);
});

export default app;
