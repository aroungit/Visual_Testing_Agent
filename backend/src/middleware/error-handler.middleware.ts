import { Request, Response, NextFunction } from 'express';

export interface ErrorResponse {
  type: string;
  title: string;
  status: number;
  detail: string;
  instance?: string;
}

/**
 * RFC 7807 compliant error handler
 */
export function errorHandler(
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
): void {
  console.error('Error:', err);

  // Default error values
  let status = err.status || err.statusCode || 500;
  let title = err.message || 'Internal Server Error';
  let detail = err.detail || err.message || 'An unexpected error occurred';
  let type = err.type || 'about:blank';

  // Handle specific error types
  if (err.name === 'ValidationError') {
    status = 400;
    title = 'Validation Error';
    type = 'validation-error';
  } else if (err.name === 'MulterError') {
    status = 400;
    title = 'File Upload Error';
    detail = err.message;
    type = 'upload-error';
  } else if (err.message && err.message.includes('Invalid file type')) {
    // Handle file filter errors from multer
    status = 400;
    title = err.message;
    detail = err.message;
    type = 'validation-error';
  } else if (err.code === 'ENOENT') {
    status = 404;
    title = 'File Not Found';
    detail = 'The requested file does not exist';
    type = 'file-not-found';
  }

  // Construct RFC 7807 error response
  const errorResponse: ErrorResponse = {
    type,
    title,
    status,
    detail,
    instance: req.path,
  };

  res.status(status).json(errorResponse);
}

/**
 * 404 handler for undefined routes
 */
export function notFoundHandler(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const error: ErrorResponse = {
    type: 'not-found',
    title: 'Route Not Found',
    status: 404,
    detail: `The route ${req.method} ${req.path} does not exist`,
    instance: req.path,
  };

  res.status(404).json(error);
}

/**
 * Async error wrapper to catch errors in async route handlers
 */
export function asyncHandler(fn: Function) {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}
