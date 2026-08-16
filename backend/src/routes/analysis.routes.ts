import { Router } from 'express';
import { analyzeImages } from '../controllers/analysis.controller';
import { asyncHandler } from '../middleware/error-handler.middleware';
import { upload } from '../middleware/validation.middleware';

const router = Router();

/**
 * POST /api/v1/analyze
 * Analyze uploaded images
 * 
 * Accepts multipart/form-data with:
 * - mode: "current-sprint" | "regression"
 * - currentImage: file upload
 * - baselineImage: file upload (required for regression)
 * - regressionMode: "pixel" | "text" | "hybrid" (required for regression)
 * - checklist: JSON string of array [{category, criteria}] (required for current-sprint)
 */
router.post(
  '/',
  upload.fields([
    { name: 'currentImage', maxCount: 1 },
    { name: 'baselineImage', maxCount: 1 },
  ]),
  asyncHandler(analyzeImages)
);

export default router;
