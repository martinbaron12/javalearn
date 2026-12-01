import { useState } from "react";
import {
  useDeletePaymentOrderById,
  type PaymentOrderResponseDTO,
} from "../api/generated/api";
import { useAccountDirectory } from "../hooks/useBanking";
import { useListAnimation } from "../hooks/useListAnimation";
import {
  accountTitle,
  formatAccountNumber,
  formatDate,
  formatDateTime,
  formatEUR,
} from "../lib/format";
import { errorMessage } from "../lib/errors";
import { statusHint } from "../lib/paymentStatus";
import { invalidatePayments } from "../lib/queryClient";
import { Alert, Button, StatusBadge } from "./ui";

type Direction = "out" | "in" | "internal";

function directionOf(
  p: PaymentOrderResponseDTO,
  myIds: Set<number>,
): Direction {
  const fromMine = p.fromAccountId != null && myIds.has(p.fromAccountId);
  const toMine = p.toAccountId != null && myIds.has(p.toAccountId);
  if (fromMine && toMine) return "internal";
  return toMine ? "in" : "out";
}

const DIRECTION_UI: Record<
  Direction,
  { icon: string; className: string; sign: string }
> = {
  out: {
    icon: "↑",
    className: "bg-slate-800 text-slate-300 border-slate-700",
    sign: "−",
  },
  in: {
    icon: "↓",
    className: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    sign: "+",
  },
  internal: {
    icon: "⇄",
    className: "bg-blue-500/10 text-blue-300 border-blue-500/20",
    sign: "",
  },
};

type Props = {
  payments: PaymentOrderResponseDTO[];
  myAccountIds: number[];
  /** compact = bez akcií (prehľad na dashboarde) */
  compact?: boolean;
  onEdit?: (payment: PaymentOrderResponseDTO) => void;
};

export function PaymentList({
  payments,
  myAccountIds,
  compact,
  onEdit,
}: Props) {
  const myIds = new Set(myAccountIds);
  const { byId: accountsById } = useAccountDirectory();

  /** Vlastný účet -> názov, cudzí účet -> číslo účtu */
  const accountRef = (id?: number) => {
    if (id == null) return "—";
    const account = accountsById.get(id);
    if (!account) return "Neznámy účet";
    return myIds.has(id)
      ? accountTitle(account)
      : formatAccountNumber(account.accountNumber);
  };
  const [error, setError] = useState("");
  const deleteMutation = useDeletePaymentOrderById();

  const handleCancel = (id: number) => {
    if (!window.confirm(`Naozaj zrušiť platbu #${id}?`)) return;
    setError("");
    deleteMutation.mutate(
      { id },
      {
        onSuccess: () => invalidatePayments(),
        onError: (err) =>
          setError(errorMessage(err, `Platbu #${id} sa nepodarilo zrušiť.`)),
      },
    );
  };

  const listRef = useListAnimation<HTMLDivElement>(
    payments.map((p) => `${p.id}:${p.status}`).join(","),
  );

  return (
    <div ref={listRef} className="relative flex flex-col gap-3">
      {error && <Alert>{error}</Alert>}

      {payments.map((payment) => {
        const id = payment.id!;
        const direction = directionOf(payment, myIds);
        const dir = DIRECTION_UI[direction];
        const hint = statusHint(payment);
        // Prichádzajúcu platbu (z cudzieho účtu) nemôžem upraviť ani zrušiť
        const canManage = payment.status === "PENDING" && direction !== "in";
        const isDeleting =
          deleteMutation.isPending && deleteMutation.variables?.id === id;

        return (
          <div
            key={id}
            data-flip-key={id}
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-slate-900/80 hover:bg-slate-900 rounded-2xl border border-slate-800/60 transition"
          >
            <div className="flex items-center gap-4 min-w-0">
              <div
                className={`shrink-0 w-12 h-12 rounded-xl flex items-center justify-center font-bold text-lg border ${dir.className}`}
              >
                {dir.icon}
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h4 className="text-slate-200 font-semibold text-sm sm:text-base">
                    {accountRef(payment.fromAccountId)} →{" "}
                    {accountRef(payment.toAccountId)}
                  </h4>
                  <StatusBadge status={payment.status} />
                </div>
                <p className="text-slate-400 text-xs mt-0.5">
                  #{id} · splatnosť {formatDate(payment.valueDate)} · zadaná{" "}
                  {formatDateTime(payment.createdTimestamp)}
                </p>
                {hint && !compact && (
                  <p className="text-slate-500 text-xs mt-0.5">{hint}</p>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-3 sm:pl-4">
              <span
                className={`font-bold text-sm sm:text-base whitespace-nowrap ${
                  payment.status === "FAILED" || payment.status === "CANCELLED"
                    ? "text-slate-500 line-through"
                    : dir.sign === "+"
                      ? "text-emerald-400"
                      : "text-slate-200"
                }`}
              >
                {dir.sign}
                {formatEUR(payment.amount)}
              </span>

              {!compact && (
                <div className="flex gap-1.5">
                  {canManage && onEdit && (
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => onEdit(payment)}
                    >
                      Upraviť
                    </Button>
                  )}
                  {canManage && (
                    <Button
                      size="sm"
                      variant="danger"
                      disabled={isDeleting}
                      onClick={() => handleCancel(id)}
                    >
                      {isDeleting ? "Ruším..." : "Zrušiť"}
                    </Button>
                  )}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
