import { Express, Request, Response, NextFunction } from 'express';
import { AdminEventsController, AdminHandlersController } from '../controllers/AdminController';
import { PublicEventsController, PublicRegisterController } from '../controllers/PublicController';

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

  app.put('/api/admin/events/:uuid', wrap(req => {
    const ctrl = new AdminEventsController();
    return ctrl.updateEvent(String(req.params.uuid), req.body);
  }));

  app.post('/api/admin/events/:uuid/trend', wrap(req => {
    const ctrl = new AdminEventsController();
    return ctrl.getEventTrend(String(req.params.uuid));
  }));

  app.post('/api/admin/events/:uuid/close', wrap(req => {
    const ctrl = new AdminEventsController();
    return ctrl.closeEvent(String(req.params.uuid));
  }));

  app.delete('/api/admin/events/:uuid', wrap(req => {
    const ctrl = new AdminEventsController();
    return ctrl.deleteEvent(String(req.params.uuid));
  }));

  // Admin — handlers
  app.get('/api/admin/handlers', wrap(() => {
    const ctrl = new AdminHandlersController();
    return ctrl.listHandlers();
  }));

  app.post('/api/admin/handlers', wrap(req => {
    const ctrl = new AdminHandlersController();
    return ctrl.createHandler(req.body);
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
