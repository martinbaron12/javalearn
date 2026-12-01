import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  type PaymentOrderResponseDTO,
  type PaymentOrderResponseDTOStatus,
} from "../../../api/generated/api";
import { useMyAccounts, useMyPayments } from "../../../hooks/useBanking";
import { PaymentFormModal } from "../../../components/PaymentFormModal";
import { PaymentList } from "../../../components/PaymentList";
import {
  Alert,
  Button,
  Card,
  CardHeader,
  EmptyState,
  LoadingScreen,
} from "../../../components/ui";
import { errorMessage } from "../../../lib/errors";
import { STATUS_META } from "../../../lib/paymentStatus";
import { invalidatePayments } from "../../../lib/queryClient";

export const Route = createFileRoute("/_auth/payments/")({
  component: PaymentsPage,
});

type Filter = "ALL" | PaymentOrderResponseDTOStatus;

function PaymentsPage() {
  const { user, accounts, isLoading, error } = useMyAccounts();
  const myAccountIds = accounts.map((a) => a.id!);
  const {
    payments,
    isLoading: paymentsLoading,
    error: paymentsError,
  } = useMyPayments(myAccountIds);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<PaymentOrderResponseDTO>();
  const [filter, setFilter] = useState<Filter>("ALL");

  if (isLoading || paymentsLoading) return <LoadingScreen />;
  if (error || paymentsError || !user?.id) {
    return (
      <Alert>
        {errorMessage(error ?? paymentsError, "Nepodarilo sa načítať údaje.")}
      </Alert>
    );
  }

  const counts = payments.reduce<Partial<Record<Filter, number>>>((acc, p) => {
    const s = p.status;
    if (s) acc[s] = (acc[s] ?? 0) + 1;
    return acc;
  }, {});
  const filters: Filter[] = [
    "ALL",
    ...(Object.keys(STATUS_META) as PaymentOrderResponseDTOStatus[]).filter(
      (s) => counts[s],
    ),
  ];
  const visible =
    filter === "ALL" ? payments : payments.filter((p) => p.status === filter);

  const openNew = () => {
    setEditing(undefined);
    setFormOpen(true);
  };
  const openEdit = (p: PaymentOrderResponseDTO) => {
    setEditing(p);
    setFormOpen(true);
  };

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">
            Platby
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Platobné príkazy sa spracúvajú automaticky v deň splatnosti.
          </p>
        </div>
        <Button onClick={openNew} disabled={accounts.length === 0}>
          + Nová platba
        </Button>
      </div>

      {accounts.length === 0 && (
        <Alert tone="info">
          Na posielanie platieb potrebujete účet. Vytvoríte si ho v sekcii Účty.
        </Alert>
      )}

      <Card>
        <CardHeader
          title="Moje platobné príkazy"
          subtitle="Odoslané aj prijaté platby vrátane tých z trvalých príkazov. Nové platby sa načítajú automaticky."
        />

        {payments.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-5">
            {filters.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                  filter === f
                    ? "bg-blue-600 border-blue-600 text-white"
                    : "border-slate-700 text-slate-400 hover:text-white hover:bg-slate-800"
                }`}
              >
                {f === "ALL" ? "Všetky" : STATUS_META[f].label}
                <span className="ml-1.5 opacity-70">
                  {f === "ALL" ? payments.length : counts[f]}
                </span>
              </button>
            ))}
          </div>
        )}

        {visible.length > 0 ? (
          <PaymentList
            payments={visible}
            myAccountIds={myAccountIds}
            onEdit={openEdit}
          />
        ) : (
          <EmptyState
            title={
              payments.length
                ? "Žiadne platby v tomto stave"
                : "Zatiaľ žiadne platby"
            }
            text={
              payments.length
                ? undefined
                : "Vytvorte platbu a sledujte, ako ju banka spracuje."
            }
            action={
              !payments.length &&
              accounts.length > 0 && (
                <Button onClick={openNew}>Nová platba</Button>
              )
            }
          />
        )}
      </Card>

      <PaymentFormModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        accounts={accounts}
        payment={editing}
        onSaved={() => invalidatePayments()}
      />
    </>
  );
}
