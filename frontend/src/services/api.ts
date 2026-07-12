import axios from 'axios';

const BASE_URL = '/api';

export const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(error)
);

export interface AdminEvent {
  uuid: string;
  createdAt: string;
  name: string;
  dateTime: string;
  address: string;
  postalCode: string;
  deadline: string;
  capacity: number;
  registrationCount: number;
  handler: { uuid: string; name: string };
}

export interface AdminEventsResponse {
  total: number;
  events: AdminEvent[];
}

export interface Handler {
  uuid: string;
  name: string;
  email: string;
}

export interface PublicEvent {
  uuid: string;
  name: string;
  dateTime: string;
  address: string;
  deadline: string;
}

export interface TrendItem {
  date: string;
  registrationCount: number;
  newRegistrationCount: number;
}

export const adminApi = {
  getEvents: async (params: {
    page: number;
    search?: string;
    open?: boolean;
  }): Promise<AdminEventsResponse> => {
    const query = new URLSearchParams({ page: String(params.page) });
    if (params.search) query.set('search', params.search);
    if (params.open) query.set('open', 'true');
    const res = await api.get<AdminEventsResponse>(`/admin/events?${query}`);
    return res.data;
  },

  createEvent: async (data: {
    name: string;
    dateTime: string;
    postalCode: string;
    deadline: string;
    capacity: number;
    handlerUuid: string;
  }): Promise<void> => {
    await api.post('/admin/events', data);
  },

  updateEvent: async (params: {
    uuid: string;
    data: { name: string; dateTime: string; postalCode: string; deadline: string; capacity: number; handlerUuid: string };
  }): Promise<void> => {
    await api.put(`/admin/events/${params.uuid}`, params.data);
  },

  getHandlers: async (): Promise<Handler[]> => {
    const res = await api.get<Handler[]>('/admin/handlers');
    return res.data;
  },

  getTrend: async (uuid: string): Promise<TrendItem[]> => {
    const res = await api.post<TrendItem[]>(`/admin/events/${uuid}/trend`);
    return res.data;
  },

  closeEvent: async (uuid: string): Promise<void> => {
    await api.post(`/admin/events/${uuid}/close`);
  },

  deleteEvent: async (uuid: string): Promise<void> => {
    await api.delete(`/admin/events/${uuid}`);
  },

  createHandler: async (data: { name: string; email: string }): Promise<void> => {
    await api.post('/admin/handlers', data);
  },
};

export const publicApi = {
  getEvents: async (): Promise<PublicEvent[]> => {
    const res = await api.get<PublicEvent[]>('/public/events');
    return res.data;
  },

  register: async (data: {
    eventUuid: string;
    emailAddress: string;
  }): Promise<{ registrationNo: string }> => {
    const res = await api.post<{ registrationNo: string }>('/public/register', data);
    return res.data;
  },
};
