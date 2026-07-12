import { v4 as uuidv4 } from 'uuid';
import { Op } from 'sequelize';
import { ValidationError, ClientError } from '../middlewares/errorHandler';
import { validateRegisterInput } from '../validations/registrationValidation';
import { Event } from '../models/Event';
import { Employee } from '../models/Employee';
import { findEventByPk, makeRegCountSubquery } from '../repositories/eventRepository';
import {
  findRegistrationByEventAndEmail,
  createRegistrationWithNextNo,
} from '../repositories/registrationRepository';
import { logger } from '../config/logger';
import { PublicEventItem, RegisterInput, RegisterResponse } from '../types';

export type { PublicEventItem, RegisterInput, RegisterResponse };

export async function listPublicEventsService(): Promise<PublicEventItem[]> {
  const now = new Date();
  const registrationCountSubquery = makeRegCountSubquery();

  const events = await Event.findAll({
    where: { deadline: { [Op.gte]: now } },
    include: [{ model: Employee, as: 'handler', attributes: [], required: false }],
    attributes: { include: [[registrationCountSubquery, 'registrationCount']] },
    order: [['dateTime', 'ASC']],
  });

  return events
    .filter(e => {
      const count = parseInt((e as any).dataValues.registrationCount as string, 10) || 0;
      return new Date(e.deadline) >= now && count < e.capacity;
    })
    .map(e => ({
      uuid: e.uuid,
      name: e.name,
      dateTime: e.dateTime.toISOString(),
      address: e.address,
      deadline: e.deadline.toISOString(),
    }));
}

export async function registerForEventService(body: RegisterInput): Promise<RegisterResponse> {
  const { eventUuid, emailAddress } = body;

  const errors = validateRegisterInput(body);
  if (Object.keys(errors).length > 0) {
    throw new ValidationError('Validation failed', errors);
  }

  const normalizedEmail = emailAddress.trim().toLowerCase();
  const now = new Date();

  const event = await findEventByPk(eventUuid);
  if (!event) throw new ClientError('Event not found');

  const registrationCount = parseInt(
    ((event as any).dataValues.registrationCount as string) || '0',
    10,
  );

  if (new Date(event.dateTime) < now) {
    throw new ClientError('Registration is closed: the event has already taken place');
  }
  if (new Date(event.deadline) < now) {
    throw new ClientError('Registration is closed: the deadline has passed');
  }
  if (registrationCount >= event.capacity) {
    throw new ClientError('Registration is closed: the event is at full capacity');
  }

  const existing = await findRegistrationByEventAndEmail(eventUuid, normalizedEmail);
  if (existing) {
    throw new ValidationError('Validation failed', {
      emailAddress: ['This email address is already registered for this event'],
    });
  }

  try {
    const registration = await createRegistrationWithNextNo(eventUuid, normalizedEmail, uuidv4());
    return { registrationNo: registration.registrationNo };
  } catch (err: any) {
    if (err.name === 'SequelizeUniqueConstraintError') {
      throw new ValidationError('Validation failed', {
        emailAddress: ['This email address is already registered for this event'],
      });
    }
    logger.error(`Registration transaction failed: ${err.message}`);
    throw err;
  }
}
