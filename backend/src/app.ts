import express, { type Express, Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { errorHandler } from './middlewares/errorHandler';
import { logger } from './config/logger';
import { RegisterRoutes } from './routes';

const app: Express = express();

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use((req, _res, next) => {
  logger.info(`${req.method} ${req.path}`);
  next();
});

app.get('/api/healthz', (_req: Request, res: Response) => {
  res.status(200).json({ status: 'ok' });
});

RegisterRoutes(app);

app.use(errorHandler);

export default app;
