const eur = new Intl.NumberFormat("sk-SK", {
  style: "currency",
  currency: "EUR",
});

export const formatEUR = (value?: number | null) => eur.format(value ?? 0);

/** "2026-11-25" alebo ISO timestamp -> "25. 11. 2026" */
export const formatDate = (iso?: string | null) => {
  if (!iso) return "—";
  const date = new Date(iso.length === 10 ? `${iso}T00:00:00` : iso);
  return date.toLocaleDateString("sk-SK");
};

export const formatDateTime = (iso?: string | null) => {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("sk-SK", {
    dateStyle: "short",
    timeStyle: "short",
  });
};

/** Dnešný dátum v lokálnom čase vo formáte YYYY-MM-DD (ako LocalDate na BE) */
export const todayISO = () => {
  const d = new Date();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mm}-${dd}`;
};

/** Odstráni medzery a prevedie na veľké písmená (tak sa číslo účtu ukladá) */
export const normalizeAccountNumber = (raw: string) =>
  raw.replace(/\s/g, "").toUpperCase();

/** "SK3112000000198742637541" -> "SK31 1200 0000 1987 4263 7541" */
export const formatAccountNumber = (value?: string | null) =>
  value ? normalizeAccountNumber(value).replace(/(.{4})(?=.)/g, "$1 ") : "—";

type AccountLike = { accountName?: string; accountNumber?: string } | null;

/** Názov účtu, ak chýba tak jeho číslo */
export const accountTitle = (account?: AccountLike) =>
  account?.accountName?.trim() || formatAccountNumber(account?.accountNumber);

/** "12,50" / "12.5" -> 12.5; neplatné -> NaN */
export const parseAmount = (raw: string) =>
  Number(raw.trim().replace(/\s/g, "").replace(",", "."));
