import { Body, Controller, Post, Route, SuccessResponse } from 'tsoa';
import { v4 as uuidv4 } from 'uuid';
import { ValidationError, ClientError } from '../middlewares/errorHandler';
import { validateRegisterInput } from '../validations/registrationValidation';
import { findEventByPk } from '../repositories/eventRepository';
import {
  findRegistrationByEventAndEmail,
  createRegistrationWithNextNo,
} from '../repositories/registrationRepository';
import { logger } from '../config/logger';

type RegisterBody = {
  eventUuid: string;
  emailAddress: string;
};

type RegisterResponse = {
  registrationNo: string;
};

@Route('public/register')
export class PublicRegisterController extends Controller {
  @Post('/')
  @SuccessResponse('200')
  public async registerForEvent(@Body() body: RegisterBody): Promise<RegisterResponse> {
    const { eventUuid, emailAddress } = body;

    const errors = validateRegisterInput(body);
    if (Object.keys(errors).length > 0) {
      throw new ValidationError('Validation failed', errors);
    }

    const normalizedEmail = emailAddress.trim().toLowerCase();
    const now = new Date();

    const event = await findEventByPk(eventUuid);
    if (!event) {
      throw new ClientError('Event not found');
    }

    const registrationCount = parseInt(
      ((event as any).dataValues.registrationCount as string) || '0',
      10,
    );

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

    let registrationNo: string;
    try {
      const registration = await createRegistrationWithNextNo(eventUuid, normalizedEmail, uuidv4());
      registrationNo = registration.registrationNo;
    } catch (err: any) {
      if (err.name === 'SequelizeUniqueConstraintError') {
        throw new ValidationError('Validation failed', {
          emailAddress: ['This email address is already registered for this event'],
        });
      }
      logger.error(`Registration transaction failed: ${err.message}`);
      throw err;
    }

    return { registrationNo };
  }
}
