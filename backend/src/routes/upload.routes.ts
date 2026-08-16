import { Router } from 'express';
import { handleUpload, getUploadStatus } from '../controllers/upload.controller';
import {
  upload,
  validateMode,
  validateRegressionMode,
  validateUploadedFiles,
} from '../middleware/validation.middleware';
import { asyncHandler } from '../middleware/error-handler.middleware';

const router = Router();

/**
 * POST /api/v1/upload
 * Upload images for analysis
 */
router.post(
  '/',
  upload.fields([
    { name: 'currentImage', maxCount: 1 },
    { name: 'baselineImage', maxCount: 1 },
  ]),
  validateMode,
  validateRegressionMode,
  validateUploadedFiles,
  asyncHandler(handleUpload)
);

/**
 * GET /api/v1/upload/:uploadId
 * Get upload status
 */
router.get('/:uploadId', asyncHandler(getUploadStatus));

export default router;
