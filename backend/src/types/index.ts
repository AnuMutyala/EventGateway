export interface PaginatedEventsQuery {
  page?: string;
  search?: string;
  open?: string;
}

export interface AdminEventItem {
  uuid: string;
  createdAt: string;
  name: string;
  dateTime: string;
  address: string;
  deadline: string;
  capacity: number;
  registrationCount: number;
  handler: {
    uuid: string;
    name: string;
  };
}

export interface AdminEventsResponse {
  total: number;
  events: AdminEventItem[];
}

export interface CreateEventInput {
  name: string;
  dateTime: string;
  postalCode: string;
  deadline: string;
  capacity: number;
  handlerUuid: string;
}

export interface PublicEventItem {
  uuid: string;
  name: string;
  dateTime: string;
  address: string;
  deadline: string;
}

export interface RegisterInput {
  eventUuid: string;
  emailAddress: string;
}

export interface RegisterResponse {
  registrationNo: string;
}
