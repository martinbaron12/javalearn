import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useMyAccounts, useMyPayments } from "../../../hooks/useBanking";
import { PaymentFormModal } from "../../../components/PaymentFormModal";
import { PaymentList } from "../../../components/PaymentList";
import { DepositModal } from "../../../components/DepositModal";
import { CreateAccountModal } from "../../../components/CreateAccountModal";
import {
  Alert,
  Button,
  Card,
  CardHeader,
  EmptyState,
  LoadingScreen,
} from "../../../components/ui";
import { formatAccountNumber, formatEUR } from "../../../lib/format";
import { errorMessage } from "../../../lib/errors";
import { isActiveStatus } from "../../../lib/paymentStatus";
import { invalidatePayments } from "../../../lib/queryClient";

export const Route = createFileRoute("/_auth/dashboard/")({
  component: DashboardPage,
});

const RECENT_LIMIT = 5;

function DashboardPage() {
  const { user, accounts, totalBalance, isLoading, error } = useMyAccounts();
  const myAccountIds = accounts.map((a) => a.id!);
  const { payments } = useMyPayments(myAccountIds);
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [depositAccountId, setDepositAccountId] = useState<number>();
  const [createOpen, setCreateOpen] = useState(false);

  if (isLoading) return <LoadingScreen />;
  if (error) {
    return <Alert>{errorMessage(error, "Nepodarilo sa načítať údaje.")}</Alert>;
  }

  const activeCount = payments.filter((p) => isActiveStatus(p.status)).length;
  const hasAccount = accounts.length > 0;
  const depositAccount = accounts.find((a) => a.id === depositAccountId);

  return (
    <>
      {/* Hero – celkový zostatok */}
      <div className="relative overflow-hidden bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-700 p-8 rounded-3xl shadow-2xl border border-blue-500/30">
        <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-white/10 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col sm:flex-row justify-between items-start sm:items-end gap-6">
          <div>
            <p className="text-blue-100 text-sm font-medium uppercase tracking-wider mb-1">
              {hasAccount
                ? `Celkový zostatok · ${accounts.length} ${accounts.length === 1 ? "účet" : accounts.length < 5 ? "účty" : "účtov"}`
                : "Žiadny aktívny účet"}
            </p>
            <h1 className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight">
              {formatEUR(totalBalance)}
            </h1>
            <p className="text-blue-200 text-sm mt-2">
              {hasAccount
                ? activeCount > 0
                  ? `${activeCount} ${activeCount === 1 ? "platba čaká" : "platby čakajú"} na spracovanie`
                  : `Vitajte späť, ${user?.username ?? ""}`
                : "Založte si svoj prvý bankový účet jedným klikom."}
            </p>
          </div>

          <div className="flex flex-wrap gap-3 w-full sm:w-auto">
            {hasAccount ? (
              <>
                <Button
                  variant="light"
                  className="flex-1 sm:flex-none rounded-2xl py-3 px-6"
                  onClick={() => setDepositAccountId(accounts[0].id)}
                >
                  + Vložiť peniaze
                </Button>
                <Button
                  className="flex-1 sm:flex-none rounded-2xl py-3 px-6 !bg-blue-800/60 hover:!bg-blue-800 border border-blue-400/30 !shadow-none"
                  onClick={() => setPaymentOpen(true)}
                >
                  Odoslať platbu
                </Button>
              </>
            ) : (
              <Button
                variant="light"
                className="w-full sm:w-auto rounded-2xl py-3 px-6"
                onClick={() => setCreateOpen(true)}
              >
                + Vytvoriť účet
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-5 gap-8">
        {/* Účty */}
        <Card className="lg:col-span-2">
          <CardHeader
            title="Moje účty"
            action={
              <div className="flex items-center gap-3">
                {hasAccount && (
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => setCreateOpen(true)}
                  >
                    + Nový účet
                  </Button>
                )}
                <Link
                  to="/accounts"
                  className="text-xs text-blue-400 font-medium hover:underline"
                >
                  Spravovať
                </Link>
              </div>
            }
          />
          {hasAccount ? (
            <ul className="flex flex-col gap-3">
              {accounts.map((a) => (
                <li
                  key={a.id}
                  className="flex items-center justify-between gap-3 p-4 bg-slate-900/80 rounded-2xl border border-slate-800/60"
                >
                  <div className="min-w-0">
                    <p className="text-slate-200 font-semibold text-sm truncate">
                      {a.accountName || "Bez názvu"}
                    </p>
                    <p className="text-slate-500 text-xs font-mono truncate">
                      {formatAccountNumber(a.accountNumber)}
                    </p>
                  </div>
                  <p className="font-bold text-white shrink-0">
                    {formatEUR(a.balance)}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              title="Zatiaľ nemáte účet"
              text="Účet si vytvoríte tlačidlom vyššie."
            />
          )}
        </Card>

        {/* Posledné platby */}
        <Card className="lg:col-span-3">
          <CardHeader
            title="Posledné platby"
            action={
              <Link
                to="/payments"
                className="text-xs text-blue-400 font-medium hover:underline"
              >
                Zobraziť všetky
              </Link>
            }
          />
          {payments.length > 0 ? (
            <PaymentList
              compact
              payments={payments.slice(0, RECENT_LIMIT)}
              myAccountIds={myAccountIds}
            />
          ) : (
            <EmptyState
              title="Žiadne platby"
              text={
                hasAccount
                  ? "Odoslané aj prijaté platby sa zobrazia tu aj s ich stavom."
                  : "Platby budete môcť posielať po vytvorení účtu."
              }
              action={
                hasAccount && (
                  <Button onClick={() => setPaymentOpen(true)}>
                    Nová platba
                  </Button>
                )
              }
            />
          )}
        </Card>
      </div>

      <PaymentFormModal
        open={paymentOpen}
        onClose={() => setPaymentOpen(false)}
        accounts={accounts}
        onSaved={() => invalidatePayments()}
      />
      <CreateAccountModal
        open={createOpen}
        ownerId={user?.id}
        onClose={() => setCreateOpen(false)}
      />

      <DepositModal
        account={depositAccount}
        onClose={() => setDepositAccountId(undefined)}
      />
    </>
  );
}
