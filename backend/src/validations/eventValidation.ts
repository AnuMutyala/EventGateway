export interface EventValidationErrors {
  [key: string]: string[] | undefined;
  name?: string[];
  dateTime?: string[];
  postalCode?: string[];
  deadline?: string[];
  capacity?: string[];
  handlerUuid?: string[];
}

export function validateCreateEventInput(body: Record<string, unknown>): EventValidationErrors {
  const { name, dateTime, postalCode, deadline, capacity, handlerUuid } = body as Record<string, any>;
  const errors: EventValidationErrors = {};

  if (!name || typeof name !== 'string' || name.trim().length === 0) {
    errors.name = ['Event name is required'];
  }

  const dateTimeVal = dateTime ? new Date(dateTime) : null;
  if (!dateTime) {
    errors.dateTime = ['Date and time is required'];
  } else if (!dateTimeVal || isNaN(dateTimeVal.getTime())) {
    errors.dateTime = ['Invalid date and time format'];
  } else if (dateTimeVal <= new Date()) {
    errors.dateTime = ['Event date and time must be in the future'];
  }

  if (!postalCode || typeof postalCode !== 'string') {
    errors.postalCode = ['Postal code is required'];
  } else if (!/^\d{6}$/.test(postalCode.trim())) {
    errors.postalCode = ['Postal code must be a 6-digit number'];
  }

  const deadlineVal = deadline ? new Date(deadline) : null;
  if (!deadline) {
    errors.deadline = ['Registration deadline is required'];
  } else if (!deadlineVal || isNaN(deadlineVal.getTime())) {
    errors.deadline = ['Invalid deadline format'];
  } else {
    if (deadlineVal <= new Date()) {
      errors.deadline = ['Registration deadline must be in the future'];
    } else if (dateTimeVal && !errors.dateTime && deadlineVal >= dateTimeVal) {
      errors.deadline = ['Registration deadline must be before the event date and time'];
    }
  }

  if (capacity === undefined || capacity === null) {
    errors.capacity = ['Capacity is required'];
  } else {
    const cap = Number(capacity);
    if (isNaN(cap) || !Number.isInteger(cap)) {
      errors.capacity = ['Capacity must be an integer'];
    } else if (cap <= 0) {
      errors.capacity = ['Capacity must be greater than 0'];
    } else if (cap > 99999) {
      errors.capacity = ['Capacity cannot exceed 99999'];
    }
  }

  if (!handlerUuid || typeof handlerUuid !== 'string') {
    errors.handlerUuid = ['Handler is required'];
  }

  return errors;
}
