import { Request, Response, NextFunction } from 'express';
import multer from 'multer';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';

const UPLOAD_DIR = process.env.UPLOAD_DIR || './uploads';

// Configure multer storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, UPLOAD_DIR);
  },
  filename: (req, file, cb) => {
    const uniqueId = uuidv4();
    const ext = path.extname(file.originalname);
    cb(null, `${uniqueId}${ext}`);
  },
});

// File filter - only accept images
const fileFilter = (req: any, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  const allowedMimes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  const allowedExtensions = ['.jpg', '.jpeg', '.png', '.webp'];
  
  const ext = path.extname(file.originalname).toLowerCase();
  
  console.log(`📎 File upload attempt: ${file.originalname} (MIME: ${file.mimetype}, Ext: ${ext})`);
  
  // Accept file if MIME type is correct OR if extension is valid
  // (Windows sometimes sends application/octet-stream for images)
  const validMime = allowedMimes.includes(file.mimetype);
  const validExt = allowedExtensions.includes(ext);
  
  if (validMime || validExt) {
    if (!validMime && validExt) {
      console.log(`⚠️  MIME type '${file.mimetype}' not recognized, accepting based on extension '${ext}'`);
    }
    cb(null, true);
  } else {
    const error: any = new Error(`Invalid file type. Only JPEG, PNG, and WebP images are allowed. Got: ${file.mimetype} with extension ${ext}`);
    error.statusCode = 400;
    cb(error);
  }
};

// Multer upload configuration
export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB max file size
  },
});

/**
 * Validate mode parameter (current-sprint or regression)
 */
export function validateMode(req: Request, res: Response, next: NextFunction): void {
  const { mode } = req.body;

  if (!mode) {
    res.status(400).json({
      type: 'validation-error',
      title: 'Missing Required Field',
      status: 400,
      detail: 'The "mode" field is required',
      instance: req.path,
    });
    return;
  }

  if (!['current-sprint', 'regression'].includes(mode)) {
    res.status(400).json({
      type: 'validation-error',
      title: 'Invalid Mode',
      status: 400,
      detail: 'Mode must be either "current-sprint" or "regression"',
      instance: req.path,
    });
    return;
  }

  next();
}

/**
 * Validate regression mode parameters
 */
export function validateRegressionMode(req: Request, res: Response, next: NextFunction): void {
  const { mode, regressionMode } = req.body;

  if (mode === 'regression') {
    if (!regressionMode) {
      res.status(400).json({
        type: 'validation-error',
        title: 'Missing Regression Mode',
        status: 400,
        detail: 'The "regressionMode" field is required when mode is "regression"',
        instance: req.path,
      });
      return;
    }

    if (!['pixel', 'text', 'hybrid'].includes(regressionMode)) {
      res.status(400).json({
        type: 'validation-error',
        title: 'Invalid Regression Mode',
        status: 400,
        detail: 'Regression mode must be "pixel", "text", or "hybrid"',
        instance: req.path,
      });
      return;
    }
  }

  next();
}

/**
 * Validate uploaded files
 */
export function validateUploadedFiles(req: Request, res: Response, next: NextFunction): void {
  const { mode } = req.body;
  const files = req.files as { [fieldname: string]: Express.Multer.File[] } | undefined;

  console.log('🔍 Validating uploaded files:');
  console.log('  - Mode:', mode);
  console.log('  - Files object:', files ? 'present' : 'missing');
  console.log('  - File fields:', files ? Object.keys(files) : []);
  if (files) {
    for (const [key, value] of Object.entries(files)) {
      console.log(`  - ${key}:`, value.map(f => f.filename).join(', '));
    }
  }

  // For current-sprint mode, only currentImage is required
  if (mode === 'current-sprint') {
    if (!files?.currentImage || files.currentImage.length === 0) {
      res.status(400).json({
        type: 'validation-error',
        title: 'Missing Image',
        status: 400,
        detail: 'Current image is required for current-sprint mode',
        instance: req.path,
      });
      return;
    }
  }

  // For regression mode, both currentImage and baselineImage are required
  if (mode === 'regression') {
    if (!files?.currentImage || files.currentImage.length === 0) {
      res.status(400).json({
        type: 'validation-error',
        title: 'Missing Current Image',
        status: 400,
        detail: 'Current image is required for regression mode',
        instance: req.path,
      });
      return;
    }

    if (!files?.baselineImage || files.baselineImage.length === 0) {
      res.status(400).json({
        type: 'validation-error',
        title: 'Missing Baseline Image',
        status: 400,
        detail: 'Baseline image is required for regression mode',
        instance: req.path,
      });
      return;
    }
  }

  next();
}
