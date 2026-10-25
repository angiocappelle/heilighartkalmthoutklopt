/**
 * School password login is separate from the automatic Grok viewer session.
 * The viewer session would otherwise skip the aanmeldscherm and land staff
 * straight on the authenticator. The cookie is only a signal that this browser
 * finished email + password; the session still has to be a real credential
 * account or the gate keeps its own session.
 */
export const SCHOOL_LOGIN_COOKIE = "klopt_school";

export function schoolLoginCookieValue(cookieHeader: string): string {
  const match = cookieHeader
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${SCHOOL_LOGIN_COOKIE}=`));
  if (!match) return "";
  try {
    return decodeURIComponent(match.slice(SCHOOL_LOGIN_COOKIE.length + 1));
  } catch {
    return "";
  }
}

const keptProviders = new Set(["credential", "microsoft"]);

export function keepsSchoolPasswordSession(
  cookieHeader: string,
  accounts: readonly { providerId: string }[],
): boolean {
  if (schoolLoginCookieValue(cookieHeader) !== "1") return false;
  return accounts.some((account) => keptProviders.has(account.providerId));
}

export function hasSchoolLogin(): boolean {
  if (typeof document === "undefined") return false;
  return schoolLoginCookieValue(document.cookie) === "1";
}

export function markSchoolLogin(): void {
  if (typeof document === "undefined") return;
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${SCHOOL_LOGIN_COOKIE}=1; Path=/; Max-Age=2592000; SameSite=Lax${secure}`;
}

export function clearSchoolLogin(): void {
  if (typeof document === "undefined") return;
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${SCHOOL_LOGIN_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax${secure}`;
}
