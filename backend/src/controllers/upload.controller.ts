import { Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';

interface UploadResponse {
  uploadId: string;
  mode: 'current-sprint' | 'regression';
  regressionMode?: 'pixel' | 'text' | 'hybrid';
  files: {
    currentImage: string;
    baselineImage?: string;
  };
  timestamp: string;
}

/**
 * Handle file upload for analysis
 */
export async function handleUpload(req: Request, res: Response): Promise<void> {
  const { mode, regressionMode, checklist } = req.body;
  const files = req.files as { [fieldname: string]: Express.Multer.File[] };

  console.log('📦 Upload request received:');
  console.log('  - Mode:', mode);
  console.log('  - Files:', files ? Object.keys(files) : 'none');
  console.log('  - currentImage:', files?.currentImage?.[0]?.filename || 'missing');
  console.log('  - baselineImage:', files?.baselineImage?.[0]?.filename || 'missing');

  const uploadId = uuidv4();
  const timestamp = new Date().toISOString();

  if (!files?.currentImage?.[0]) {
    throw new Error('Current image is required');
  }

  const currentImage = files.currentImage[0];
  const baselineImage = files.baselineImage?.[0];

  const response: UploadResponse = {
    uploadId,
    mode,
    files: {
      currentImage: currentImage.filename,
      ...(baselineImage && { baselineImage: baselineImage.filename }),
    },
    timestamp,
  };

  if (mode === 'regression' && regressionMode) {
    response.regressionMode = regressionMode;
  }

  // Store upload metadata (in a real app, this would go to a database)
  // For now, we'll just return the response
  console.log(`📤 Upload received: ${uploadId} (${mode} mode)`);

  res.status(201).json(response);
}

/**
 * Get upload status
 */
export async function getUploadStatus(req: Request, res: Response): Promise<void> {
  const { uploadId } = req.params;

  // In a real app, this would query the database
  // For now, return a placeholder
  res.json({
    uploadId,
    status: 'uploaded',
    timestamp: new Date().toISOString(),
  });
}
