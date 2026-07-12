import { Request, Response, NextFunction } from 'express';
import { logger } from '../config/logger';

export class AppError extends Error {
  constructor(
    public message: string,
    public statusCode: number = 500,
    public errors?: Record<string, string[] | undefined>
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export class ValidationError extends AppError {
  constructor(message: string, errors?: Record<string, string[] | undefined>) {
    super(message, 421, errors);
    this.name = 'ValidationError';
  }
}

export class ClientError extends AppError {
  constructor(message: string) {
    super(message, 400);
    this.name = 'ClientError';
  }
}

export function errorHandler(
  err: Error,
  req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof AppError) {
    const body: Record<string, unknown> = { message: err.message };
    if (err.errors) {
      body.errors = err.errors;
    }
    res.status(err.statusCode).json(body);
    return;
  }

  logger.error(`Unexpected error on ${req.method} ${req.path}: ${err.message}`);
  res.status(500).json({ message: 'An unexpected error occurred' });
}
