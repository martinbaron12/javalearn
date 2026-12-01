import { useState, type FormEvent } from "react";
import {
  useUpdateAccount,
  type AccountResponseDTO,
} from "../api/generated/api";
import { accountTitle, formatEUR, parseAmount } from "../lib/format";
import { errorMessage } from "../lib/errors";
import { invalidateAccounts } from "../lib/queryClient";
import { inputClass } from "../lib/styles";
import { Alert, Button, Field, Modal } from "./ui";

type Props = {
  account?: AccountResponseDTO;
  onClose: () => void;
};

/**
 * Testovací vklad – BE nemá samostatný endpoint na vklad, preto sa
 * nový zostatok nastaví cez PUT /api/account/{id}.
 */
export function DepositModal({ account, onClose }: Props) {
  return (
    <Modal
      open={!!account}
      onClose={onClose}
      title={`Vklad na ${accountTitle(account)}`}
    >
      {account && (
        <DepositForm key={account.id} account={account} onClose={onClose} />
      )}
    </Modal>
  );
}

const QUICK_AMOUNTS = [10, 50, 100, 500];

function DepositForm({
  account,
  onClose,
}: {
  account: AccountResponseDTO;
  onClose: () => void;
}) {
  const [raw, setRaw] = useState("");
  const [error, setError] = useState("");
  const mutation = useUpdateAccount();

  const amount = parseAmount(raw);
  const current = account.balance ?? 0;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError("");
    if (!Number.isFinite(amount) || amount <= 0) {
      setError("Suma musí byť kladné číslo.");
      return;
    }
    if (Math.round(amount * 100) !== amount * 100) {
      setError("Suma môže mať najviac 2 desatinné miesta.");
      return;
    }

    mutation.mutate(
      {
        id: account.id!,
        data: {
          ownerId: account.ownerId,
          balance: Math.round((current + amount) * 100) / 100,
        },
      },
      {
        onSuccess: () => {
          invalidateAccounts();
          onClose();
        },
        onError: (err) => setError(errorMessage(err, "Vklad sa nepodaril.")),
      },
    );
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
      {error && <Alert>{error}</Alert>}

      <p className="text-sm text-slate-400">
        Aktuálny zostatok:{" "}
        <strong className="text-slate-100">{formatEUR(current)}</strong>
      </p>

      <Field label="Suma vkladu (€)">
        <input
          autoFocus
          className={inputClass}
          inputMode="decimal"
          placeholder="0,00"
          value={raw}
          onChange={(e) => setRaw(e.target.value)}
        />
      </Field>

      <div className="flex flex-wrap gap-2">
        {QUICK_AMOUNTS.map((v) => (
          <Button
            key={v}
            size="sm"
            variant="secondary"
            onClick={() => setRaw(String(v))}
          >
            +{v} €
          </Button>
        ))}
      </div>

      {Number.isFinite(amount) && amount > 0 && (
        <p className="text-sm text-slate-400">
          Nový zostatok:{" "}
          <strong className="text-emerald-400">
            {formatEUR(current + amount)}
          </strong>
        </p>
      )}

      <div className="flex gap-3 justify-end pt-2">
        <Button
          variant="secondary"
          onClick={onClose}
          disabled={mutation.isPending}
        >
          Zrušiť
        </Button>
        <Button type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? "Vkladám..." : "Vložiť"}
        </Button>
      </div>
    </form>
  );
}
