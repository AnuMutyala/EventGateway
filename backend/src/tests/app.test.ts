import request from 'supertest';
import express from 'express';
import app from '../app';
import { errorHandler, AppError } from '../middlewares/errorHandler';
import { mergeUniqueEvents } from '../services/adminEventService';

describe('GET /api/healthz', () => {
  it('should return 200 with status ok', async () => {
    const res = await request(app).get('/api/healthz');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });
});

describe('errorHandler middleware', () => {
  it('should return 500 for unexpected errors', async () => {
    const testApp = express();
    testApp.get('/boom', (_req, _res) => {
      throw new Error('surprise');
    });
    testApp.use(errorHandler);

    const res = await request(testApp).get('/boom');
    expect(res.status).toBe(500);
    expect(res.body).toEqual({ message: 'An unexpected error occurred' });
  });

  it('should return AppError statusCode and message', async () => {
    const testApp = express();
    testApp.get('/apperr', (_req, _res) => {
      throw new AppError('something bad', 418);
    });
    testApp.use(errorHandler);

    const res = await request(testApp).get('/apperr');
    expect(res.status).toBe(418);
    expect(res.body.message).toBe('something bad');
  });

  it('should default AppError statusCode to 500', async () => {
    const testApp = express();
    testApp.get('/apperr-default', (_req, _res) => {
      throw new AppError('default status');
    });
    testApp.use(errorHandler);

    const res = await request(testApp).get('/apperr-default');
    expect(res.status).toBe(500);
    expect(res.body.message).toBe('default status');
  });

  it('should include errors field when AppError has errors', async () => {
    const testApp = express();
    testApp.get('/apperr-errors', (_req, _res) => {
      throw new AppError('validation failed', 422, { field: ['is required'] });
    });
    testApp.use(errorHandler);

    const res = await request(testApp).get('/apperr-errors');
    expect(res.status).toBe(422);
    expect(res.body.message).toBe('validation failed');
    expect(res.body.errors).toEqual({ field: ['is required'] });
  });
});

describe('mergeUniqueEvents', () => {
  it('should add events from extra that are not in base', () => {
    const base = [{ uuid: 'a' }, { uuid: 'b' }] as any[];
    const extra = [{ uuid: 'b' }, { uuid: 'c' }] as any[];
    const result = mergeUniqueEvents(base, extra);
    expect(result.map((e: any) => e.uuid)).toEqual(['a', 'b', 'c']);
  });

  it('should return base unchanged when extra is empty', () => {
    const base = [{ uuid: 'a' }] as any[];
    const result = mergeUniqueEvents(base, []);
    expect(result).toHaveLength(1);
  });
});
