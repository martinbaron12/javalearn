import { useState, type FormEvent } from "react";
import {
  CreateOrUpdateStandingOrderRequestDTOStandingOrderPeriod as Period,
  useCreateStandingOrder,
  type AccountResponseDTO,
  type CreateOrUpdateStandingOrderRequestDTOStandingOrderPeriod,
  type StandingOrderResponseDTO,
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
import { PERIOD_LABEL } from "../lib/standingOrder";
import { inputClass } from "../lib/styles";
import { Alert, Button, Field, LoadingScreen, Modal } from "./ui";

type Props = {
  open: boolean;
  onClose: () => void;
  accounts: AccountResponseDTO[];
  onSaved: (standingOrder: StandingOrderResponseDTO) => void;
};

export function StandingOrderFormModal(props: Props) {
  return (
    <Modal open={props.open} onClose={props.onClose} title="Nový trvalý príkaz">
      {props.open && <StandingOrderFormLoader {...props} />}
    </Modal>
  );
}

/** Formulár potrebuje zoznam všetkých účtov (číslo účtu -> id príjemcu) */
function StandingOrderFormLoader(props: Props) {
  const directory = useAccountDirectory();
  if (directory.isLoading) return <LoadingScreen text="Načítavam účty..." />;
  return <StandingOrderForm {...props} allAccounts={directory.all} />;
}

const PERIODS = Object.values(Period);

function StandingOrderForm({
  onClose,
  accounts,
  onSaved,
  allAccounts,
}: Props & { allAccounts: AccountResponseDTO[] }) {
  const [form, setForm] = useState({
    fromAccountId: String(accounts[0]?.id ?? ""),
    toAccountNumber: "",
    amount: "",
    period:
      Period.MIN as CreateOrUpdateStandingOrderRequestDTOStandingOrderPeriod,
    fromDate: todayISO(),
    toDate: "",
  });
  const [error, setError] = useState("");
  const mutation = useCreateStandingOrder();

  const fromId = Number(form.fromAccountId);
  const fromAccount = accounts.find((a) => a.id === fromId);
  const toNumber = normalizeAccountNumber(form.toAccountNumber);
  const toAccount = allAccounts.find(
    (a) =>
      a.accountNumber && normalizeAccountNumber(a.accountNumber) === toNumber,
  );
  const amount = parseAmount(form.amount);
  const otherOwnAccounts = accounts.filter((a) => a.id !== fromId);

  const validate = (): string | null => {
    if (!fromAccount) return "Vyberte účet, z ktorého sa bude platiť.";
    if (!toNumber) return "Zadajte číslo účtu príjemcu.";
    if (toAccount?.id == null)
      return `Účet s číslom ${formatAccountNumber(toNumber)} neexistuje.`;
    if (toAccount.id === fromId)
      return "Účet príjemcu musí byť iný ako účet odosielateľa.";
    if (!Number.isFinite(amount) || amount <= 0)
      return "Suma musí byť kladné číslo.";
    if (Math.round(amount * 100) !== amount * 100)
      return "Suma môže mať najviac 2 desatinné miesta.";
    if (!form.fromDate) return "Zadajte dátum začiatku.";
    if (form.fromDate < todayISO())
      return "Dátum začiatku nemôže byť v minulosti.";
    if (form.toDate && form.toDate < form.fromDate)
      return "Dátum konca nemôže byť pred dátumom začiatku.";
    return null;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError("");
    const problem = validate();
    if (problem) {
      setError(problem);
      return;
    }

    mutation.mutate(
      {
        data: {
          fromAccountId: fromId,
          toAccountId: toAccount!.id,
          amount,
          standingOrderPeriod: form.period,
          fromDate: form.fromDate,
          toDate: form.toDate || undefined,
        },
      },
      {
        onSuccess: (res) => {
          onSaved(res.data);
          onClose();
        },
        onError: (err) =>
          setError(errorMessage(err, "Trvalý príkaz sa nepodarilo vytvoriť.")),
      },
    );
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

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <Field label="Suma (€)">
          <input
            className={inputClass}
            inputMode="decimal"
            placeholder="0,00"
            value={form.amount}
            onChange={(e) => setForm({ ...form, amount: e.target.value })}
          />
        </Field>

        <Field label="Opakovanie">
          <select
            className={inputClass}
            value={form.period}
            onChange={(e) =>
              setForm({
                ...form,
                period: e.target
                  .value as CreateOrUpdateStandingOrderRequestDTOStandingOrderPeriod,
              })
            }
          >
            {PERIODS.map((p) => (
              <option key={p} value={p}>
                {PERIOD_LABEL[p]}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <Field label="Platí od">
          <input
            type="date"
            className={`${inputClass} [color-scheme:dark]`}
            min={todayISO()}
            value={form.fromDate}
            onChange={(e) => setForm({ ...form, fromDate: e.target.value })}
          />
        </Field>

        <Field label="Platí do" hint="Nepovinné – prázdne = bez obmedzenia">
          <input
            type="date"
            className={`${inputClass} [color-scheme:dark]`}
            min={form.fromDate || todayISO()}
            value={form.toDate}
            onChange={(e) => setForm({ ...form, toDate: e.target.value })}
          />
        </Field>
      </div>

      <div className="flex gap-3 justify-end pt-2">
        <Button
          variant="secondary"
          onClick={onClose}
          disabled={mutation.isPending}
        >
          Zrušiť
        </Button>
        <Button type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? "Vytváram..." : "Vytvoriť trvalý príkaz"}
        </Button>
      </div>
    </form>
  );
}
