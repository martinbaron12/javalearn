import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

export const invalidatePayments = () =>
  queryClient.invalidateQueries({
    predicate: (q) => String(q.queryKey[0]).startsWith("/api/paymentOrder"),
  });

export const invalidateStandingOrders = () =>
  queryClient.invalidateQueries({
    predicate: (q) => String(q.queryKey[0]).startsWith("/api/standingOrder"),
  });

/** Kľúče z orval-u sú URL, napr. "/api/account/ownerId/1" */
export const invalidateAccounts = () =>
  queryClient.invalidateQueries({
    predicate: (q) => String(q.queryKey[0]).startsWith("/api/account"),
  });
