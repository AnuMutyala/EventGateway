import { isValidEmail } from '../utils';

export interface RegistrationValidationErrors {
  [key: string]: string[] | undefined;
  eventUuid?: string[];
  emailAddress?: string[];
}

export function validateRegisterInput(body: Record<string, unknown>): RegistrationValidationErrors {
  const { eventUuid, emailAddress } = body as Record<string, any>;
  const errors: RegistrationValidationErrors = {};

  if (!eventUuid || typeof eventUuid !== 'string') {
    errors.eventUuid = ['Event is required'];
  }

  if (!emailAddress || typeof emailAddress !== 'string' || emailAddress.trim().length === 0) {
    errors.emailAddress = ['Email address is required'];
  } else if (!isValidEmail(emailAddress.trim())) {
    errors.emailAddress = ['Invalid email address format'];
  }

  return errors;
}
