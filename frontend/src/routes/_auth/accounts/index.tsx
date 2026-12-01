import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  useDeleteAccountById,
  type AccountResponseDTO,
} from "../../../api/generated/api";
import { useMyAccounts } from "../../../hooks/useBanking";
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
import {
  accountTitle,
  formatAccountNumber,
  formatEUR,
} from "../../../lib/format";
import { errorMessage } from "../../../lib/errors";
import { invalidateAccounts } from "../../../lib/queryClient";

export const Route = createFileRoute("/_auth/accounts/")({
  component: AccountsPage,
});

function AccountsPage() {
  const { user, accounts, totalBalance, isLoading, error } = useMyAccounts();
  const [depositAccountId, setDepositAccountId] = useState<number>();
  const [actionError, setActionError] = useState("");
  const [copiedId, setCopiedId] = useState<number>();
  const [createOpen, setCreateOpen] = useState(false);

  const deleteAccount = useDeleteAccountById({
    mutation: {
      onSuccess: () => invalidateAccounts(),
      onError: (err, { id }) =>
        setActionError(
          errorMessage(
            err,
            `Účet ${accountTitle(accounts.find((a) => a.id === id))} sa nepodarilo zmazať. Účet s naviazanými platbami zmazať nemožno.`,
          ),
        ),
    },
  });

  const handleCreate = () => {
    setActionError("");
    setCreateOpen(true);
  };

  const handleDelete = (account: AccountResponseDTO) => {
    const balance = account.balance ?? 0;
    const msg =
      balance > 0
        ? `Účet ${accountTitle(account)} má zostatok ${formatEUR(balance)}, ktorý sa zmazaním stratí. Naozaj zmazať?`
        : `Naozaj zmazať účet ${accountTitle(account)}?`;
    if (!window.confirm(msg)) return;
    setActionError("");
    deleteAccount.mutate({ id: account.id! });
  };

  const handleCopy = async (id: number, accountNumber?: string) => {
    if (!accountNumber) return;
    try {
      await navigator.clipboard.writeText(accountNumber);
      setCopiedId(id);
      setTimeout(() => setCopiedId(undefined), 1500);
    } catch {
      /* clipboard nemusí byť dostupný – ignorujeme */
    }
  };

  if (isLoading) return <LoadingScreen />;
  if (error) {
    return <Alert>{errorMessage(error, "Nepodarilo sa načítať účty.")}</Alert>;
  }

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">
            Účty
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Spolu na účtoch:{" "}
            <strong className="text-slate-200">
              {formatEUR(totalBalance)}
            </strong>
          </p>
        </div>
        <Button onClick={handleCreate}>+ Nový účet</Button>
      </div>

      {actionError && <Alert>{actionError}</Alert>}

      {accounts.length === 0 ? (
        <Card>
          <EmptyState
            title="Zatiaľ nemáte žiadny účet"
            text="Vytvorte si prvý účet a môžete začať vkladať a posielať peniaze."
            action={<Button onClick={handleCreate}>+ Vytvoriť účet</Button>}
          />
        </Card>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {accounts.map((a) => {
            const isDeleting =
              deleteAccount.isPending && deleteAccount.variables?.id === a.id;
            return (
              <Card key={a.id} className="!p-6 flex flex-col gap-6">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-lg font-bold text-white truncate">
                      {a.accountName || "Bez názvu"}
                    </p>
                    <p className="text-xs text-slate-400 font-mono mt-0.5 break-all">
                      {formatAccountNumber(a.accountNumber)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy(a.id!, a.accountNumber)}
                    className="text-xs text-slate-400 hover:text-white px-2 py-1 rounded-lg hover:bg-slate-800 transition cursor-pointer"
                    title="Skopírovať číslo účtu"
                  >
                    {copiedId === a.id ? "Skopírované ✓" : "Kopírovať č."}
                  </button>
                </div>

                <div>
                  <p className="text-xs text-slate-500 mb-1">Zostatok</p>
                  <p className="text-3xl font-extrabold text-white tracking-tight">
                    {formatEUR(a.balance)}
                  </p>
                </div>

                <div className="flex gap-2 mt-auto">
                  <Button
                    className="flex-1"
                    onClick={() => setDepositAccountId(a.id)}
                  >
                    + Vklad
                  </Button>
                  <Button
                    variant="danger"
                    disabled={isDeleting}
                    onClick={() => handleDelete(a)}
                  >
                    {isDeleting ? "Mažem..." : "Zmazať"}
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Card>
        <CardHeader
          title="Ako to funguje"
          subtitle="Číslo účtu pošlite tomu, kto vám má poslať peniaze."
        />
        <ul className="text-sm text-slate-400 list-disc pl-5 space-y-1.5">
          <li>Vklad je testovací – priamo navýši zostatok účtu.</li>
          <li>
            Účet, z ktorého alebo na ktorý už išla platba, sa nedá zmazať.
          </li>
        </ul>
      </Card>

      <CreateAccountModal
        open={createOpen}
        ownerId={user?.id}
        onClose={() => setCreateOpen(false)}
      />

      <DepositModal
        account={accounts.find((a) => a.id === depositAccountId)}
        onClose={() => setDepositAccountId(undefined)}
      />
    </>
  );
}
