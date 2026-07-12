import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminApi, publicApi } from '../services/api';

export function useAdminEvents(params: { page: number; search?: string; open?: boolean }) {
  return useQuery({
    queryKey: ['admin-events', params],
    queryFn: () => adminApi.getEvents(params),
  });
}

export function useHandlers() {
  return useQuery({
    queryKey: ['handlers'],
    queryFn: () => adminApi.getHandlers(),
  });
}

export function useCreateEvent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: adminApi.createEvent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-events'] });
    },
  });
}

export function useUpdateEvent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: adminApi.updateEvent,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-events'] }),
  });
}

export function useCloseEvent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: adminApi.closeEvent,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-events'] }),
  });
}

export function useDeleteEvent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: adminApi.deleteEvent,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-events'] }),
  });
}

export function useCreateHandler() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: adminApi.createHandler,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['handlers'] }),
  });
}

export function useEventTrend(uuid: string | null) {
  return useQuery({
    queryKey: ['event-trend', uuid],
    queryFn: () => adminApi.getTrend(uuid!),
    enabled: !!uuid,
  });
}

export function usePublicEvents() {
  return useQuery({
    queryKey: ['public-events'],
    queryFn: () => publicApi.getEvents(),
  });
}

export function useRegister() {
  return useMutation({
    mutationFn: publicApi.register,
  });
}
