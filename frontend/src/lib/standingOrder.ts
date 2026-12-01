import type {
  CreateOrUpdateStandingOrderRequestDTOStandingOrderPeriod,
  StandingOrderResponseDTOStatus,
} from "../api/generated/api";

export const PERIOD_LABEL: Record<
  CreateOrUpdateStandingOrderRequestDTOStandingOrderPeriod,
  string
> = {
  TEN_SEC: "Každých 10 sekúnd",
  THIRTY_SEC: "Každých 30 sekúnd",
  MIN: "Každú minútu",
};

export const STANDING_STATUS_META: Record<
  StandingOrderResponseDTOStatus,
  { label: string; className: string }
> = {
  ACTIVE: {
    label: "Aktívny",
    className: "bg-emerald-500/10 text-emerald-300 border-emerald-500/30",
  },
  SUSPENDED: {
    label: "Pozastavený",
    className: "bg-amber-500/10 text-amber-300 border-amber-500/30",
  },
  COMPLETED: {
    label: "Ukončený",
    className: "bg-blue-500/10 text-blue-300 border-blue-500/30",
  },
  CANCELLED: {
    label: "Zrušený",
    className: "bg-slate-500/10 text-slate-300 border-slate-500/30",
  },
};
