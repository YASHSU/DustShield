import { QueryClient } from '@tanstack/react-query';

export const STALE_TIME = 5 * 60 * 1000;
export const GC_TIME = 30 * 60 * 1000;

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      staleTime: STALE_TIME,
      gcTime: GC_TIME,
    },
  },
});
