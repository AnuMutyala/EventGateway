import { Express, Request, Response, NextFunction } from 'express';
import { AdminEventsController } from '../controllers/AdminEventsController';
import { AdminHandlersController } from '../controllers/AdminHandlersController';
import { PublicEventsController } from '../controllers/PublicEventsController';
import { PublicRegisterController } from '../controllers/PublicRegisterController';

function wrap(
  fn: (req: Request, res: Response) => Promise<unknown>,
) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await fn(req, res);
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  };
}

export function RegisterRoutes(app: Express) {
  // Admin — events
  app.get('/api/admin/events', wrap(req => {
    const ctrl = new AdminEventsController();
    return ctrl.listEvents(
      Number(req.query.page) || 1,
      req.query.search as string | undefined,
      req.query.open === 'true' || req.query.open === '1',
    );
  }));

  app.post('/api/admin/events', wrap(req => {
    const ctrl = new AdminEventsController();
    return ctrl.createNewEvent(req.body);
  }));

  app.post('/api/admin/events/:uuid/trend', wrap(req => {
    const ctrl = new AdminEventsController();
    return ctrl.getEventTrend(String(req.params.uuid));
  }));

  // Admin — handlers
  app.get('/api/admin/handlers', wrap(() => {
    const ctrl = new AdminHandlersController();
    return ctrl.listHandlers();
  }));

  // Public — events
  app.get('/api/public/events', wrap(() => {
    const ctrl = new PublicEventsController();
    return ctrl.listPublicEvents();
  }));

  // Public — register
  app.post('/api/public/register', wrap(req => {
    const ctrl = new PublicRegisterController();
    return ctrl.registerForEvent(req.body);
  }));
}
