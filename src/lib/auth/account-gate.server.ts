import type { Sql } from "@/lib/db";

const setupFns = new Set([
  "getMailConfirm",
  "confirmMailCode",
  "resendMailCode",
  "getMfaStatus",
  "beginMfa",
  "replaceMfa",
  "confirmMfa",
  "verifyMfa",
]);

export function isAccountSetupFn(name: string): boolean {
  return setupFns.has(name);
}

/** Leerkrachten, secretariaat en beheerders ronden mail en MFA af vóór beschermde functies. Leerlingen en ouders niet. */
export async function assertAccountReady(sql: Sql, userId: string, sessionId: string): Promise<void> {
  if (sessionId === "dev") return;
  const { assertStaffMfa } = await import("@/features/mfa/api");
  await assertStaffMfa(sql, userId);
}
