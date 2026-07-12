export interface PaginatedEventsQuery {
  page?: string;
  search?: string;
  open?: string;
}

export interface HandlerDTO {
  uuid: string;
  name: string;
}

export interface AdminEventItem {
  uuid: string;
  createdAt: string;
  name: string;
  dateTime: string;
  address: string;
  postalCode: string;
  deadline: string;
  capacity: number;
  registrationCount: number;
  handler: HandlerDTO;
}

export interface AdminEventsResponse {
  total: number;
  events: AdminEventItem[];
}

export interface CreateEventInput extends Record<string, unknown> {
  name: string;
  dateTime: string;
  postalCode: string;
  deadline: string;
  capacity: number;
  handlerUuid: string;
}

export type UpdateEventInput = CreateEventInput;

export interface TrendPoint {
  date: string;
  registrationCount: number;
  newRegistrationCount: number;
}

export interface PublicEventItem {
  uuid: string;
  name: string;
  dateTime: string;
  address: string;
  deadline: string;
}

export interface RegisterInput extends Record<string, unknown> {
  eventUuid: string;
  emailAddress: string;
}

export interface CreateHandlerInput extends Record<string, unknown> {
  name: string;
  email: string;
}

export interface RegisterResponse {
  registrationNo: string;
}

