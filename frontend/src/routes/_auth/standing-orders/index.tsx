import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  useAccountDirectory,
  useMyAccounts,
  useMyStandingOrders,
} from "../../../hooks/useBanking";
import { StandingOrderFormModal } from "../../../components/StandingOrderFormModal";
import {
  Alert,
  Button,
  Card,
  CardHeader,
  EmptyState,
  LoadingScreen,
} from "../../../components/ui";
import {
  accountTitle,
  formatAccountNumber,
  formatDate,
  formatEUR,
} from "../../../lib/format";
import { errorMessage } from "../../../lib/errors";
import { invalidateStandingOrders } from "../../../lib/queryClient";
import { PERIOD_LABEL, STANDING_STATUS_META } from "../../../lib/standingOrder";

export const Route = createFileRoute("/_auth/standing-orders/")({
  component: StandingOrdersPage,
});

function StandingOrdersPage() {
  const { accounts, isLoading, error } = useMyAccounts();
  const { byId: accountsById } = useAccountDirectory();
  const [formOpen, setFormOpen] = useState(false);
  const {
    standingOrders,
    isLoading: ordersLoading,
    error: ordersError,
  } = useMyStandingOrders(accounts.map((a) => a.id!));

  if (isLoading || ordersLoading) return <LoadingScreen />;
  if (error || ordersError) {
    return (
      <Alert>
        {errorMessage(error ?? ordersError, "Nepodarilo sa načítať údaje.")}
      </Alert>
    );
  }

  const myIds = new Set(accounts.map((a) => a.id));
  /** Vlastný účet -> názov, cudzí účet -> číslo účtu */
  const accountRef = (id?: number) => {
    const account = id != null ? accountsById.get(id) : undefined;
    if (!account) return "Neznámy účet";
    return myIds.has(id)
      ? accountTitle(account)
      : formatAccountNumber(account.accountNumber);
  };

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">
            Trvalé príkazy
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Opakovaná platba rovnakej sumy na ten istý účet.
          </p>
        </div>
        <Button onClick={() => setFormOpen(true)} disabled={!accounts.length}>
          + Nový trvalý príkaz
        </Button>
      </div>

      {accounts.length === 0 && (
        <Alert tone="info">
          Na trvalý príkaz potrebujete účet. Vytvoríte si ho v sekcii Účty.
        </Alert>
      )}

      <Card>
        <CardHeader
          title="Moje trvalé príkazy"
          subtitle="Odchádzajúce aj prichádzajúce trvalé príkazy na mojich účtoch."
        />
        {standingOrders.length === 0 ? (
          <EmptyState
            title="Zatiaľ žiadny trvalý príkaz"
            text="Nastavte si platbu, ktorá sa bude automaticky opakovať."
            action={
              accounts.length > 0 && (
                <Button onClick={() => setFormOpen(true)}>
                  + Vytvoriť trvalý príkaz
                </Button>
              )
            }
          />
        ) : (
          <ul className="flex flex-col gap-3">
            {standingOrders.map((so) => {
              const status = so.status
                ? STANDING_STATUS_META[so.status]
                : undefined;
              return (
                <li
                  key={so.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-slate-900/80 rounded-2xl border border-slate-800/60"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="text-slate-200 font-semibold text-sm sm:text-base">
                        {accountRef(so.fromAccountId)} →{" "}
                        {accountRef(so.toAccountId)}
                      </h4>
                      {status && (
                        <span
                          className={`px-2 py-0.5 rounded-full text-xs font-semibold border ${status.className}`}
                        >
                          {status.label}
                        </span>
                      )}
                    </div>
                    <p className="text-slate-400 text-xs mt-0.5">
                      {so.standingOrderPeriod &&
                        PERIOD_LABEL[so.standingOrderPeriod]}{" "}
                      · od {formatDate(so.fromDate)}
                      {so.toDate
                        ? ` do ${formatDate(so.toDate)}`
                        : " · bez obmedzenia"}
                    </p>
                  </div>
                  <span className="font-bold text-slate-200 whitespace-nowrap">
                    {formatEUR(so.amount)}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </Card>

      <StandingOrderFormModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        accounts={accounts}
        onSaved={() => invalidateStandingOrders()}
      />
    </>
  );
}
