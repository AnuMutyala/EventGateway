import { Body, Controller, Delete, Get, Path, Post, Put, Query, Route, SuccessResponse } from 'tsoa';
import { findAllEmployees } from '../repositories/employeeRepository';
import {
  listEventsService,
  createEventService,
  updateEventService,
  getEventTrendService,
  closeEventService,
  deleteEventService,
  createHandlerService,
} from '../services/adminEventService';
import { AdminEventsResponse, CreateEventInput, UpdateEventInput, CreateHandlerInput, TrendPoint } from '../types';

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

  @Post('/')
  @SuccessResponse('200')
  public async createHandler(@Body() body: CreateHandlerInput): Promise<null> {
    await createHandlerService(body);
    return null;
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

  @Put('{uuid}')
  @SuccessResponse('200')
  public async updateEvent(@Path() uuid: string, @Body() body: UpdateEventInput): Promise<null> {
    await updateEventService(uuid, body);
    return null;
  }

  @Post('{uuid}/trend')
  @SuccessResponse('200')
  public async getEventTrend(@Path() uuid: string): Promise<TrendPoint[]> {
    return getEventTrendService(uuid);
  }

  @Post('{uuid}/close')
  @SuccessResponse('200')
  public async closeEvent(@Path() uuid: string): Promise<null> {
    await closeEventService(uuid);
    return null;
  }

  @Delete('{uuid}')
  @SuccessResponse('200')
  public async deleteEvent(@Path() uuid: string): Promise<null> {
    await deleteEventService(uuid);
    return null;
  }
}
