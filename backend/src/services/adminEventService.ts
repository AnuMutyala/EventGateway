import { Op, WhereOptions } from 'sequelize';
import { ValidationError, ClientError } from '../middlewares/errorHandler';
import { validateAndGetAddress, ValidationError as OnemapValidationError } from './onemapService';
import { validateCreateEventInput } from '../validations/eventValidation';
import { Event } from '../models/Event';
import {
  findEventsWithHandler,
  findEventByPk,
  findEventByName,
  findEventByNameExcluding,
  findOpenEventsByHandler,
  findOpenEventsByHandlerExcluding,
  findRegistrationsByEvent,
  createEvent,
  updateEventByUuid,
  closeEventByUuid,
  deleteEventByUuid,
} from '../repositories/eventRepository';
import { findEmployeeByPk, createEmployee } from '../repositories/employeeRepository';
import { makeLikeOp } from '../repositories/eventRepository';
import { isValidEmail } from '../utils';
import {
  AdminEventsResponse,
  CreateEventInput,
  UpdateEventInput,
  CreateHandlerInput,
  TrendPoint,
} from '../types';

export type { AdminEventsResponse, CreateEventInput, UpdateEventInput, CreateHandlerInput, TrendPoint };

const PAGE_SIZE = 10;

function makeSearchLike(search: string | null) {
  return search ? makeLikeOp('mysql', `%${search}%`) : null;
}

export function mergeUniqueEvents(base: Event[], extra: Event[]) {
  const seen = new Set(base.map(e => e.uuid));
  for (const e of extra) {
    if (!seen.has(e.uuid)) {
      base.push(e);
      seen.add(e.uuid);
    }
  }
  return base;
}

function isEventOpen(deadline: Date, registrationCount: number, capacity: number): boolean {
  return new Date(deadline) >= new Date() && registrationCount < capacity;
}

function getRegistrationCount(event: Event): number {
  return parseInt(((event as unknown as any).dataValues.registrationCount as string) || '0', 10);
}

export async function listEventsService(
  page: number,
  search?: string,
  open?: boolean,
): Promise<AdminEventsResponse> {
  const pg = Math.max(1, Number(page) || 1);
  const searchStr = (search || '').trim();
  const openFilter = !!open;
  const offset = (pg - 1) * PAGE_SIZE;

  const baseWhere: WhereOptions = {};
  if (openFilter) {
    (baseWhere as any).deadline = { [Op.gte]: new Date() };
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
    allEvents = allEvents.filter(e => isEventOpen(e.deadline, getRegistrationCount(e), e.capacity));
  }

  const total = allEvents.length;
  const events = allEvents.slice(offset, offset + PAGE_SIZE).map(e => {
    const handler = (e as unknown as any).handler as { uuid?: string; name?: string } | undefined;
    return {
      uuid: e.uuid,
      createdAt: e.createdAt!.toISOString(),
      name: e.name,
      dateTime: new Date(e.dateTime).toISOString(),
      address: e.address,
      postalCode: e.postalCode,
      deadline: new Date(e.deadline).toISOString(),
      capacity: e.capacity,
      registrationCount: getRegistrationCount(e),
      handler: { uuid: handler?.uuid || '', name: handler?.name || '' },
    };
  });

  return { total, events };
}

export async function createEventService(body: CreateEventInput): Promise<void> {
  const { name, dateTime, postalCode, deadline, capacity, handlerUuid } = body;

  const errors = validateCreateEventInput(body);
  if (Object.keys(errors).length > 0) {
    throw new ValidationError('Validation failed', errors);
  }

  const handler = await findEmployeeByPk(handlerUuid);
  if (!handler) throw new ClientError('Handler not found');

  const existingEvent = await findEventByName(name.trim());
  if (existingEvent) {
    throw new ValidationError('Validation failed', {
      name: ['An event with this name already exists'],
    });
  }

  const handlerOpenEvents = await findOpenEventsByHandler(handlerUuid);
  const hasOpenEvent = handlerOpenEvents.some(e =>
    isEventOpen(e.deadline, getRegistrationCount(e), e.capacity),
  );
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
}

export async function updateEventService(uuid: string, body: UpdateEventInput): Promise<void> {
  const { name, dateTime, postalCode, deadline, capacity, handlerUuid } = body;

  const event = await findEventByPk(uuid);
  if (!event) throw new ClientError('Event not found');
  if (getRegistrationCount(event) > 0) throw new ClientError('Cannot update an event that has registrations');

  const errors = validateCreateEventInput(body);
  if (Object.keys(errors).length > 0) throw new ValidationError('Validation failed', errors);

  const handler = await findEmployeeByPk(handlerUuid);
  if (!handler) throw new ClientError('Handler not found');

  const sameName = await findEventByNameExcluding(name.trim(), uuid);
  if (sameName) {
    throw new ValidationError('Validation failed', { name: ['An event with this name already exists'] });
  }

  const handlerOpenEvents = await findOpenEventsByHandlerExcluding(handlerUuid, uuid);
  const hasOpenEvent = handlerOpenEvents.some(e => isEventOpen(e.deadline, getRegistrationCount(e), e.capacity));
  if (hasOpenEvent) {
    throw new ValidationError('Validation failed', {
      handlerUuid: ['This handler already has an open event and cannot be assigned to another'],
    });
  }

  let address: string;
  if (postalCode.trim() === event.postalCode) {
    address = event.address; // unchanged — skip OneMap round-trip
  } else {
    try {
      address = await validateAndGetAddress(postalCode.trim());
    } catch (err: any) {
      if (err instanceof OnemapValidationError) {
        throw new ValidationError('Validation failed', { postalCode: [err.message] });
      }
      throw new ValidationError('Validation failed', { postalCode: ['Unable to validate postal code. Please try again later.'] });
    }
  }

  await updateEventByUuid(uuid, {
    name: name.trim(),
    dateTime: new Date(dateTime),
    address,
    postalCode: postalCode.trim(),
    deadline: new Date(deadline),
    capacity: Number(capacity),
    handlerUuid,
  });
}

export async function getEventTrendService(uuid: string): Promise<TrendPoint[]> {
  const event = await findEventByPk(uuid);
  if (!event) throw new ClientError('Event not found');

  const startDate = new Date(event.createdAt!);
  startDate.setHours(0, 0, 0, 0);

  const registrations = await findRegistrationsByEvent(uuid);

  const endDate = new Date(event.deadline);
  endDate.setHours(23, 59, 59, 999);

  const today = new Date();
  today.setHours(23, 59, 59, 999);

  const effectiveEndDate = endDate < today ? endDate : today;

  const dates: string[] = [];
  const cur = new Date(startDate);
  while (cur <= effectiveEndDate) {
    dates.push(cur.toISOString().split('T')[0]);
    cur.setDate(cur.getDate() + 1);
  }

  return dates.map(dateStr => {
    const dateStart = new Date(`${dateStr}T00:00:00.000Z`);
    const dateEnd = new Date(`${dateStr}T23:59:59.999Z`);
    return {
      date: dateStr,
      registrationCount: registrations.filter(r => new Date(r.createdAt!) <= dateEnd).length,
      newRegistrationCount: registrations.filter(r => {
        const d = new Date(r.createdAt!);
        return d >= dateStart && d <= dateEnd;
      }).length,
    };
  });
}

export async function closeEventService(uuid: string): Promise<void> {
  const event = await Event.findByPk(uuid);
  if (!event) throw new ClientError('Event not found');
  await closeEventByUuid(uuid);
}

export async function deleteEventService(uuid: string): Promise<void> {
  const event = await findEventByPk(uuid); // includes registrationCount subquery
  if (!event) throw new ClientError('Event not found');
  const regCount = getRegistrationCount(event);
  if (regCount > 0) throw new ClientError('Cannot delete an event that has registrations');
  await deleteEventByUuid(uuid);
}

export async function createHandlerService(body: CreateHandlerInput): Promise<void> {
  const name = (body.name as string || '').trim();
  const email = (body.email as string || '').trim().toLowerCase();
  const errors: Record<string, string[]> = {};

  if (!name) errors.name = ['Name is required'];
  if (!email) {
    errors.email = ['Email is required'];
  } else if (!isValidEmail(email)) {
    errors.email = ['Invalid email format'];
  }

  if (Object.keys(errors).length > 0) throw new ValidationError('Validation failed', errors);

  try {
    await createEmployee({ name, email });
  } catch (err: any) {
    if (err.name === 'SequelizeUniqueConstraintError') {
      throw new ValidationError('Validation failed', { email: ['This email is already in use'] });
    }
    throw err;
  }
}
