import { useState, type FormEvent } from "react";
import {
  useCreatePaymentOrder,
  useUpdatePaymentOrder,
  type AccountResponseDTO,
  type PaymentOrderResponseDTO,
} from "../api/generated/api";
import { useAccountDirectory } from "../hooks/useBanking";
import {
  accountTitle,
  formatAccountNumber,
  formatEUR,
  normalizeAccountNumber,
  parseAmount,
  todayISO,
} from "../lib/format";
import { errorMessage } from "../lib/errors";
import { inputClass } from "../lib/styles";
import { Alert, Button, Field, LoadingScreen, Modal } from "./ui";

type Props = {
  open: boolean;
  onClose: () => void;
  accounts: AccountResponseDTO[];
  /** Ak je zadané, formulár upravuje existujúci (PENDING) príkaz */
  payment?: PaymentOrderResponseDTO;
  onSaved: (payment: PaymentOrderResponseDTO) => void;
};

export function PaymentFormModal(props: Props) {
  // key zabezpečí čistý formulár pri každom otvorení / inej platbe
  return (
    <Modal
      open={props.open}
      onClose={props.onClose}
      title={
        props.payment ? `Upraviť platbu #${props.payment.id}` : "Nová platba"
      }
    >
      {props.open && <PaymentFormLoader {...props} />}
    </Modal>
  );
}

/** Formulár potrebuje zoznam všetkých účtov (číslo účtu -> id príjemcu) */
function PaymentFormLoader(props: Props) {
  const directory = useAccountDirectory();
  if (directory.isLoading) return <LoadingScreen text="Načítavam účty..." />;
  return (
    <PaymentForm
      key={props.payment?.id ?? "new"}
      {...props}
      directory={directory}
    />
  );
}

function PaymentForm({
  onClose,
  accounts,
  payment,
  onSaved,
  directory,
}: Props & { directory: ReturnType<typeof useAccountDirectory> }) {
  const isEdit = !!payment;
  const [form, setForm] = useState({
    fromAccountId: String(payment?.fromAccountId ?? accounts[0]?.id ?? ""),
    toAccountNumber:
      payment?.toAccountId != null
        ? (directory.byId.get(payment.toAccountId)?.accountNumber ?? "")
        : "",
    amount: payment?.amount != null ? String(payment.amount) : "",
    valueDate: payment?.valueDate ?? todayISO(),
  });
  const [error, setError] = useState("");

  const createMutation = useCreatePaymentOrder();
  const updateMutation = useUpdatePaymentOrder();
  const isBusy = createMutation.isPending || updateMutation.isPending;

  const fromId = Number(form.fromAccountId);
  const toNumber = normalizeAccountNumber(form.toAccountNumber);
  const toAccount = directory.all.find(
    (a) =>
      a.accountNumber && normalizeAccountNumber(a.accountNumber) === toNumber,
  );
  const toId = toAccount?.id;
  const amount = parseAmount(form.amount);
  const fromAccount = accounts.find((a) => a.id === fromId);
  const insufficient =
    fromAccount != null &&
    Number.isFinite(amount) &&
    amount > (fromAccount.balance ?? 0);

  const otherOwnAccounts = accounts.filter((a) => a.id !== fromId);

  const validate = (): string | null => {
    if (!fromAccount) return "Vyberte účet, z ktorého chcete platiť.";
    if (!toNumber) return "Zadajte číslo účtu príjemcu.";
    if (toId == null)
      return `Účet s číslom ${formatAccountNumber(toNumber)} neexistuje.`;
    if (toId === fromId)
      return "Účet príjemcu musí byť iný ako účet odosielateľa.";
    if (!Number.isFinite(amount) || amount <= 0)
      return "Suma musí byť kladné číslo.";
    if (Math.round(amount * 100) !== amount * 100)
      return "Suma môže mať najviac 2 desatinné miesta.";
    if (!form.valueDate) return "Zadajte dátum splatnosti.";
    if (!isEdit && form.valueDate < todayISO())
      return "Dátum splatnosti nemôže byť v minulosti.";
    return null;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    const problem = validate();
    if (problem) {
      setError(problem);
      return;
    }

    const data = {
      fromAccountId: fromId,
      toAccountId: toId!,
      amount,
      valueDate: form.valueDate,
    };

    try {
      const res =
        isEdit && payment?.id != null
          ? await updateMutation.mutateAsync({ id: payment.id, data })
          : await createMutation.mutateAsync({ data });
      onSaved(res.data);
      onClose();
    } catch (err) {
      setError(
        errorMessage(
          err,
          isEdit
            ? "Platbu sa nepodarilo upraviť. Upraviť sa dá len čakajúca platba."
            : "Platbu sa nepodarilo vytvoriť.",
        ),
      );
    }
  };

  if (accounts.length === 0) {
    return (
      <Alert tone="info">
        Najprv si vytvorte účet – bez neho nie je z čoho platiť.
      </Alert>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
      {error && <Alert>{error}</Alert>}

      <Field label="Z účtu">
        <select
          className={inputClass}
          value={form.fromAccountId}
          onChange={(e) => setForm({ ...form, fromAccountId: e.target.value })}
        >
          {accounts.map((a) => (
            <option key={a.id} value={a.id}>
              {accountTitle(a)} ({formatAccountNumber(a.accountNumber)}) ·{" "}
              {formatEUR(a.balance)}
            </option>
          ))}
        </select>
      </Field>

      <Field
        label="Na účet (číslo účtu)"
        hint={
          otherOwnAccounts.length > 0 && (
            <span className="flex flex-wrap items-center gap-1.5 mt-1">
              Vlastný účet:
              {otherOwnAccounts.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  onClick={() =>
                    setForm({
                      ...form,
                      toAccountNumber: formatAccountNumber(a.accountNumber),
                    })
                  }
                  className="px-2 py-0.5 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
                  title={formatAccountNumber(a.accountNumber)}
                >
                  {accountTitle(a)}
                </button>
              ))}
            </span>
          )
        }
      >
        <input
          className={`${inputClass} font-mono`}
          placeholder="SK31 1200 0000 1987 4263 7541"
          value={form.toAccountNumber}
          onChange={(e) =>
            setForm({ ...form, toAccountNumber: e.target.value })
          }
        />
        {toAccount && (
          <span className="block text-xs text-emerald-400 mt-1.5">
            ✓{" "}
            {toAccount.ownerId === fromAccount?.ownerId
              ? `Vlastný účet: ${accountTitle(toAccount)}`
              : "Účet existuje"}
          </span>
        )}
      </Field>

      <Field label="Suma (€)">
        <input
          className={inputClass}
          inputMode="decimal"
          placeholder="0,00"
          value={form.amount}
          onChange={(e) => setForm({ ...form, amount: e.target.value })}
        />
      </Field>

      {insufficient && (
        <Alert tone="warning">
          Suma je vyššia ako zostatok ({formatEUR(fromAccount?.balance)}). Ak sa
          zostatok do splatnosti nezvýši, platba zlyhá.
        </Alert>
      )}

      <Field
        label="Dátum splatnosti"
        hint="Platba sa zrealizuje v tento deň. Dnešný dátum = okamžite (do ~10 s)."
      >
        <input
          type="date"
          className={`${inputClass} [color-scheme:dark]`}
          min={isEdit ? undefined : todayISO()}
          value={form.valueDate}
          onChange={(e) => setForm({ ...form, valueDate: e.target.value })}
        />
      </Field>

      <div className="flex gap-3 justify-end pt-2">
        <Button variant="secondary" onClick={onClose} disabled={isBusy}>
          Zrušiť
        </Button>
        <Button type="submit" disabled={isBusy}>
          {isBusy ? "Odosielam..." : isEdit ? "Uložiť zmeny" : "Odoslať platbu"}
        </Button>
      </div>
    </form>
  );
}
