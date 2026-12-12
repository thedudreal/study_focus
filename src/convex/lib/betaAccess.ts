export type BetaAccessStatus = "pending" | "approved" | "rejected";

export interface BetaAccessUser {
  role?: string;
  betaAccessStatus?: BetaAccessStatus;
  isAnonymous?: boolean;
}

/**
 * Regra única da beta fechada.
 *
 * - Admin sempre tem acesso, inclusive em registros legados sem o campo novo.
 * - Usuário comum só entra com aprovação explícita.
 * - Campo ausente significa pendente. Isso é intencional: cadastro aberto
 *   não pode virar acesso automático a questões reais.
 * - Conta anônima legada nunca é aprovada por esta regra.
 */
export function betaAccessStatusFor(
  user: BetaAccessUser | null | undefined,
): BetaAccessStatus {
  if (!user || user.isAnonymous) return "pending";
  if (user.role === "admin") return "approved";
  return user.betaAccessStatus ?? "pending";
}

export function isBetaApproved(
  user: BetaAccessUser | null | undefined,
): boolean {
  return betaAccessStatusFor(user) === "approved";
}

export function isAdmin(user: BetaAccessUser | null | undefined): boolean {
  return Boolean(user && !user.isAnonymous && user.role === "admin");
}
