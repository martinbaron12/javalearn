import { isAxiosError } from "axios";

/**
 * Prevedie chybu z axios / BE na čitateľnú hlášku.
 * BE pri RuntimeException vracia 500 bez správy, preto má volajúci
 * poslať konkrétny `fallback` pre danú akciu.
 */
export function errorMessage(
  err: unknown,
  fallback = "Niečo sa pokazilo. Skúste to znova.",
): string {
  if (isAxiosError(err)) {
    if (!err.response) return "Server neodpovedá. Beží backend?";

    const data = err.response.data as { message?: unknown } | undefined;
    if (data && typeof data.message === "string" && data.message) {
      return data.message;
    }

    const status = err.response.status;
    if (status === 401 || status === 403) {
      return "Nemáte oprávnenie. Prihláste sa znova.";
    }
    if (status === 404) return "Záznam sa nenašiel.";
  }
  return fallback;
}
