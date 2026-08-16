import { Router } from 'express';
import {
  generateHTMLReport,
  generatePDFReport,
  downloadReport,
} from '../controllers/reports.controller';
import { asyncHandler } from '../middleware/error-handler.middleware';

const router = Router();

/**
 * POST /api/v1/reports/html
 * Generate HTML report
 */
router.post('/html', asyncHandler(generateHTMLReport));

/**
 * POST /api/v1/reports/pdf
 * Generate PDF report from HTML
 */
router.post('/pdf', asyncHandler(generatePDFReport));

/**
 * GET /api/v1/reports/:filename
 * Download report file
 */
router.get('/:filename', asyncHandler(downloadReport));

export default router;
