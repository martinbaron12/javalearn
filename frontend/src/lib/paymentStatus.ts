import type {
  PaymentOrderResponseDTO,
  PaymentOrderResponseDTOStatus,
} from "../api/generated/api";
import { todayISO } from "./format";

export const STATUS_META: Record<
  PaymentOrderResponseDTOStatus,
  { label: string; className: string }
> = {
  PENDING: {
    label: "Čaká",
    className: "bg-amber-500/10 text-amber-300 border-amber-500/30",
  },
  PROCESSING: {
    label: "Spracúva sa",
    className: "bg-blue-500/10 text-blue-300 border-blue-500/30",
  },
  COMPLETED: {
    label: "Zrealizovaná",
    className: "bg-emerald-500/10 text-emerald-300 border-emerald-500/30",
  },
  FAILED: {
    label: "Zlyhala",
    className: "bg-red-500/10 text-red-300 border-red-500/30",
  },
  CANCELLED: {
    label: "Zrušená",
    className: "bg-slate-500/10 text-slate-300 border-slate-500/30",
  },
};

export const isActiveStatus = (status?: PaymentOrderResponseDTOStatus) =>
  status === "PENDING" || status === "PROCESSING";

/** Krátke vysvetlenie, čo sa s platbou deje (scheduler na BE beží každých 10 s) */
export function statusHint(p: PaymentOrderResponseDTO): string | null {
  switch (p.status) {
    case "PENDING":
      return p.valueDate && p.valueDate > todayISO()
        ? "Naplánovaná – spracuje sa v deň splatnosti"
        : "Spracuje sa v priebehu niekoľkých sekúnd";
    case "FAILED":
      return "Nedostatok prostriedkov na účte odosielateľa";
    default:
      return null;
  }
}
