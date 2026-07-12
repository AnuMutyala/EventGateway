import { Body, Controller, Get, Path, Post, Query, Route, SuccessResponse } from 'tsoa';
import { findAllEmployees } from '../repositories/employeeRepository';
import { listEventsService, createEventService, getEventTrendService } from '../services/adminEventService';
import { AdminEventsResponse, CreateEventInput, TrendPoint } from '../types';

// ── Types ────────────────────────────────────────────────────────────────────

type HandlerDTO = { uuid: string; name: string; email: string };

// ── Admin: Handlers ──────────────────────────────────────────────────────────

@Route('admin/handlers')
export class AdminHandlersController extends Controller {
  @Get('/')
  @SuccessResponse('200')
  public async listHandlers(): Promise<HandlerDTO[]> {
    const employees = await findAllEmployees();
    return employees.map(e => ({ uuid: e.uuid, name: e.name, email: e.email }));
  }
}

// ── Admin: Events ────────────────────────────────────────────────────────────

@Route('admin/events')
export class AdminEventsController extends Controller {
  @Get('/')
  @SuccessResponse('200')
  public async listEvents(
    @Query() page: number,
    @Query() search?: string,
    @Query() open?: boolean,
  ): Promise<AdminEventsResponse> {
    return listEventsService(page, search, open);
  }

  @Post('/')
  @SuccessResponse('200')
  public async createNewEvent(@Body() body: CreateEventInput): Promise<null> {
    await createEventService(body);
    return null;
  }

  @Post('{uuid}/trend')
  @SuccessResponse('200')
  public async getEventTrend(@Path() uuid: string): Promise<TrendPoint[]> {
    return getEventTrendService(uuid);
  }
}
