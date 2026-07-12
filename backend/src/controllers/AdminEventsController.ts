import { Body, Controller, Get, Path, Post, Query, Route, SuccessResponse } from 'tsoa';
import { Op, WhereOptions } from 'sequelize';
import { ValidationError, ClientError } from '../middlewares/errorHandler';
import { validateAndGetAddress, ValidationError as OnemapValidationError } from '../services/onemapService';
import { validateCreateEventInput } from '../validations/eventValidation';
import { Event } from '../models/Event';
import {
  findEventsWithHandler,
  findEventByPk,
  findEventByName,
  findOpenEventsByHandler,
  findRegistrationsByEvent,
  createEvent,
} from '../repositories/eventRepository';
import { findEmployeeByPk } from '../repositories/employeeRepository';
import { makeSearchLike, mergeUniqueEvents } from '../services/eventService';

const PAGE_SIZE = 10;

function isEventOpen(deadline: Date, registrationCount: number, capacity: number): boolean {
  const now = new Date();
  return new Date(deadline) >= now && registrationCount < capacity;
}

function getRegistrationCount(event: Event): number {
  return parseInt(((event as unknown as any).dataValues.registrationCount as string) || '0', 10);
}

type HandlerDTO = { uuid: string; name: string };
type EventDTO = {
  uuid: string;
  createdAt: string;
  name: string;
  dateTime: string;
  address: string;
  deadline: string;
  capacity: number;
  registrationCount: number;
  handler: HandlerDTO;
};

type ListEventsResponse = {
  total: number;
  events: EventDTO[];
};

type CreateEventBody = {
  name: string;
  dateTime: string;
  postalCode: string;
  deadline: string;
  capacity: number;
  handlerUuid: string;
};

type TrendPoint = {
  date: string;
  registrationCount: number;
  newRegistrationCount: number;
};

@Route('admin/events')
export class AdminEventsController extends Controller {
  @Get('/')
  @SuccessResponse('200')
  public async listEvents(
    @Query() page: number = 1,
    @Query() search?: string,
    @Query() open?: boolean,
  ): Promise<ListEventsResponse> {
    const pg = Math.max(1, Number(page) || 1);
    const searchStr = (search || '').trim();
    const openFilter = !!open;
    const offset = (pg - 1) * PAGE_SIZE;

    const now = new Date();
    const baseWhere: WhereOptions = {};
    if (openFilter) {
      (baseWhere as any).deadline = { [Op.gte]: now };
    }

    const searchLike = makeSearchLike(searchStr || null);
    const eventWhere: WhereOptions = { ...baseWhere };
    if (searchLike) {
      (eventWhere as any)[Op.or] = [{ name: searchLike }, { address: searchLike }];
    }

    const handlerWhere: WhereOptions | undefined = searchLike ? { name: searchLike } : undefined;

    const nameAddrEvents = await findEventsWithHandler(eventWhere);
    let allEvents = [...nameAddrEvents];

    if (searchStr && handlerWhere) {
      const handlerEvents = await findEventsWithHandler(baseWhere, handlerWhere);
      allEvents = mergeUniqueEvents(allEvents, handlerEvents);
    }

    if (openFilter) {
      allEvents = allEvents.filter(e => {
        const count = getRegistrationCount(e);
        return isEventOpen(e.deadline, count, e.capacity);
      });
    }

    const total = allEvents.length;
    const paginatedEvents = allEvents.slice(offset, offset + PAGE_SIZE);

    const events = paginatedEvents.map(e => {
      const handler = (e as unknown as any).handler as { uuid?: string; name?: string } | undefined;
      const registrationCount = getRegistrationCount(e);
      return {
        uuid: e.uuid,
        createdAt: e.createdAt!.toISOString(),
        name: e.name,
        dateTime: new Date(e.dateTime).toISOString(),
        address: e.address,
        deadline: new Date(e.deadline).toISOString(),
        capacity: e.capacity,
        registrationCount,
        handler: {
          uuid: handler?.uuid || '',
          name: handler?.name || '',
        },
      };
    });

    return { total, events };
  }

  @Post('/')
  @SuccessResponse('200')
  public async createNewEvent(@Body() body: CreateEventBody): Promise<null> {
    const { name, dateTime, postalCode, deadline, capacity, handlerUuid } = body;

    const errors = validateCreateEventInput(body);
    if (Object.keys(errors).length > 0) {
      throw new ValidationError('Validation failed', errors);
    }

    const handler = await findEmployeeByPk(handlerUuid);
    if (!handler) {
      throw new ClientError('Handler not found');
    }

    const existingEvent = await findEventByName(name.trim());
    if (existingEvent) {
      throw new ValidationError('Validation failed', {
        name: ['An event with this name already exists'],
      });
    }

    const handlerOpenEvents = await findOpenEventsByHandler(handlerUuid);
    const hasOpenEvent = handlerOpenEvents.some(e => {
      const count = getRegistrationCount(e);
      return isEventOpen(e.deadline, count, e.capacity);
    });

    if (hasOpenEvent) {
      throw new ValidationError('Validation failed', {
        handlerUuid: ['This handler already has an open event and cannot be assigned to another'],
      });
    }

    let address: string;
    try {
      address = await validateAndGetAddress(postalCode.trim());
    } catch (err: any) {
      if (err instanceof OnemapValidationError) {
        throw new ValidationError('Validation failed', { postalCode: [err.message] });
      }
      throw new ValidationError('Validation failed', {
        postalCode: ['Unable to validate postal code. Please try again later.'],
      });
    }

    await createEvent({
      name: name.trim(),
      dateTime: new Date(dateTime),
      address,
      postalCode: postalCode.trim(),
      deadline: new Date(deadline),
      capacity: Number(capacity),
      handlerUuid,
    });

    return null;
  }

  @Post('{uuid}/trend')
  @SuccessResponse('200')
  public async getEventTrend(@Path() uuid: string): Promise<TrendPoint[]> {
    const event = await findEventByPk(uuid);
    if (!event) {
      throw new ClientError('Event not found');
    }

    const startDate = new Date(event.createdAt!);
    startDate.setHours(0, 0, 0, 0);

    const registrations = await findRegistrationsByEvent(uuid);

    const endDate = new Date(event.deadline);
    endDate.setHours(23, 59, 59, 999);

    const today = new Date();
    today.setHours(23, 59, 59, 999);

    const effectiveEndDate = endDate < today ? endDate : today;

    const dates: string[] = [];
    const current = new Date(startDate);
    while (current <= effectiveEndDate) {
      dates.push(current.toISOString().split('T')[0]);
      current.setDate(current.getDate() + 1);
    }

    return dates.map(dateStr => {
      const dateStart = new Date(`${dateStr}T00:00:00.000Z`);
      const dateEnd = new Date(`${dateStr}T23:59:59.999Z`);

      const totalCount = registrations.filter(r =>
        new Date(r.createdAt!) <= dateEnd,
      ).length;

      const newCount = registrations.filter(r => {
        const d = new Date(r.createdAt!);
        return d >= dateStart && d <= dateEnd;
      }).length;

      return {
        date: dateStr,
        registrationCount: totalCount,
        newRegistrationCount: newCount,
      };
    });
  }
}
