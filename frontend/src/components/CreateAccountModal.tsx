import { useState, type FormEvent } from "react";
import { useCreateAccount } from "../api/generated/api";
import { errorMessage } from "../lib/errors";
import { invalidateAccounts } from "../lib/queryClient";
import { inputClass } from "../lib/styles";
import { Alert, Button, Field, Modal } from "./ui";

type Props = {
  open: boolean;
  ownerId?: number;
  onClose: () => void;
};

export function CreateAccountModal({ open, ownerId, onClose }: Props) {
  return (
    <Modal open={open} onClose={onClose} title="Nový účet">
      {open && <CreateAccountForm ownerId={ownerId} onClose={onClose} />}
    </Modal>
  );
}

const MAX_NAME = 100;
const MAX_NUMBER = 34; // max. dĺžka IBAN

function CreateAccountForm({
  ownerId,
  onClose,
}: {
  ownerId?: number;
  onClose: () => void;
}) {
  const [accountName, setAccountName] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [error, setError] = useState("");
  const mutation = useCreateAccount();

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError("");

    const name = accountName.trim();
    const number = accountNumber.replace(/\s/g, "").toUpperCase();

    if (!ownerId) {
      setError("Nepodarilo sa zistiť prihláseného používateľa.");
      return;
    }
    if (!name) {
      setError("Zadajte názov účtu.");
      return;
    }
    if (!number) {
      setError("Zadajte číslo účtu.");
      return;
    }
    if (!/^[A-Z0-9]+$/.test(number)) {
      setError("Číslo účtu môže obsahovať len písmená a číslice.");
      return;
    }

    mutation.mutate(
      {
        data: { ownerId, balance: 0, accountName: name, accountNumber: number },
      },
      {
        onSuccess: () => {
          invalidateAccounts();
          onClose();
        },
        onError: (err) =>
          setError(
            errorMessage(
              err,
              "Účet sa nepodarilo vytvoriť. Číslo účtu už možno existuje.",
            ),
          ),
      },
    );
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
      {error && <Alert>{error}</Alert>}

      <Field label="Názov účtu" hint="Napr. Bežný účet, Sporenie, Dovolenka">
        <input
          autoFocus
          className={inputClass}
          placeholder="Bežný účet"
          maxLength={MAX_NAME}
          value={accountName}
          onChange={(e) => setAccountName(e.target.value)}
        />
      </Field>

      <Field label="Číslo účtu" hint="Musí byť jedinečné, napr. IBAN">
        <input
          className={`${inputClass} font-mono`}
          placeholder="SK31 1200 0000 1987 4263 7541"
          maxLength={MAX_NUMBER + 8 /* medzery */}
          value={accountNumber}
          onChange={(e) => setAccountNumber(e.target.value)}
        />
      </Field>

      <div className="flex gap-3 justify-end pt-2">
        <Button
          variant="secondary"
          onClick={onClose}
          disabled={mutation.isPending}
        >
          Zrušiť
        </Button>
        <Button type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? "Vytváram..." : "Vytvoriť účet"}
        </Button>
      </div>
    </form>
  );
}
