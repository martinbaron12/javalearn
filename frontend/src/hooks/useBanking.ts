import { useEffect, useMemo, useRef } from "react";
import { useQueries } from "@tanstack/react-query";
import {
  getGetPaymentOrdersByAccountIdQueryOptions,
  getGetStandingOrderByAccountIdQueryOptions,
  useGetAccountsByOwnerId,
  useGetAllAccounts,
  type AccountResponseDTO,
  useGetProfile,
  type PaymentOrderResponseDTO,
  type StandingOrderResponseDTO,
} from "../api/generated/api";
import { invalidateAccounts } from "../lib/queryClient";

export function useCurrentUser() {
  const query = useGetProfile();
  return { ...query, user: query.data?.data };
}

/** Profil + účty prihláseného používateľa (zoradené podľa ID) */
export function useMyAccounts() {
  const { user, isLoading: isUserLoading, error: userError } = useCurrentUser();
  const ownerId = user?.id ?? 0;

  const query = useGetAccountsByOwnerId(ownerId, {
    query: { enabled: !!ownerId },
  });

  const accounts = useMemo(
    () =>
      [...(query.data?.data ?? [])].sort((a, b) => (a.id ?? 0) - (b.id ?? 0)),
    [query.data],
  );
  const totalBalance = accounts.reduce((sum, a) => sum + (a.balance ?? 0), 0);

  return {
    user,
    accounts,
    totalBalance,
    isLoading: isUserLoading || (!!ownerId && query.isLoading),
    error: userError ?? query.error,
  };
}

/**
 * Všetky účty v banke (id -> účet). Platby odkazujú na účty len cez id,
 * takže názov / číslo účtu príjemcu dohľadáme tu.
 */
export function useAccountDirectory() {
  const query = useGetAllAccounts();
  const byId = useMemo(() => {
    const map = new Map<number, AccountResponseDTO>();
    for (const a of query.data?.data ?? []) {
      if (a.id != null) map.set(a.id, a);
    }
    return map;
  }, [query.data]);

  return { byId, all: query.data?.data ?? [], isLoading: query.isLoading };
}

/** Ako často sa kontroluje, či na BE nepribudli nové platby */
const POLL_MS = 5000;

/**
 * Všetky platobné príkazy, kde je odosielateľ alebo príjemca niektorý
 * z mojich účtov (vrátane platieb vytvorených z trvalých príkazov).
 * Obnovuje sa pravidelne – trvalé príkazy generujú nové platby priebežne.
 * Keď sa zmení stav niektorej platby, obnovia sa aj zostatky účtov.
 */
export function useMyPayments(accountIds: number[]) {
  const { payments, isLoading, error } = useQueries({
    queries: accountIds.map((id) =>
      getGetPaymentOrdersByAccountIdQueryOptions(id, {
        query: { refetchInterval: POLL_MS },
      }),
    ),
    combine: (results) => {
      // Platba medzi dvoma mojimi účtami príde v oboch zoznamoch -> deduplikácia
      const sorted = mergeById<PaymentOrderResponseDTO>(
        results.map((r) => r.data?.data),
      );
      return {
        payments: sorted,
        isLoading: results.some((r) => r.isLoading),
        error: results.find((r) => r.error)?.error,
      };
    },
  });

  const statusSignature = payments.map((p) => `${p.id}:${p.status}`).join(",");
  const prevSignature = useRef(statusSignature);
  useEffect(() => {
    if (prevSignature.current !== statusSignature) {
      prevSignature.current = statusSignature;
      invalidateAccounts();
    }
  }, [statusSignature]);

  return { payments, isLoading, error };
}

/** Zlúči zoznamy z viacerých účtov, odstráni duplicity a zoradí od najnovších */
function mergeById<T extends { id?: number; createdTimestamp?: string }>(
  lists: (T[] | undefined)[],
): T[] {
  const byId = new Map<number, T>();
  for (const list of lists) {
    for (const item of list ?? []) {
      if (item.id != null) byId.set(item.id, item);
    }
  }
  return [...byId.values()].sort(
    (a, b) =>
      (b.createdTimestamp ?? "").localeCompare(a.createdTimestamp ?? "") ||
      (b.id ?? 0) - (a.id ?? 0),
  );
}

/** Trvalé príkazy, kde je odosielateľ alebo príjemca niektorý z mojich účtov */
export function useMyStandingOrders(accountIds: number[]) {
  return useQueries({
    queries: accountIds.map((id) =>
      getGetStandingOrderByAccountIdQueryOptions(id),
    ),
    combine: (results) => ({
      standingOrders: mergeById<StandingOrderResponseDTO>(
        results.map((r) => r.data?.data),
      ),
      isLoading: results.some((r) => r.isLoading),
      error: results.find((r) => r.error)?.error,
    }),
  });
}
