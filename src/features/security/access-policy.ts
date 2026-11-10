/** Wie mail en MFA nodig heeft, en wanneer een account niet geblokkeerd raakt. */

export type Person = {
  teacher: boolean;
  duty: string;
  student: boolean;
  parent: boolean;
};

const privileged = new Set(["beheerder", "secretariaat", "directie"]);

export function mustVerifyEmail(person: Person): boolean {
  if (person.teacher) return true;
  return privileged.has(person.duty);
}

export function mustUseMfa(person: Person): boolean {
  return mustVerifyEmail(person);
}

export function emailAccepted(input: { verified: boolean; microsoft: boolean }): boolean {
  return input.verified || input.microsoft;
}

export type ReadyInput = {
  person: Person;
  verified: boolean;
  microsoft: boolean;
  enrolled: boolean;
  sessionFresh: boolean;
};

export type ReadyDecision =
  | { ok: true }
  | { ok: false; kind: "email" | "mfa-setup" | "mfa-code"; message: string };

/** Beschermde functies. Aanmelden, de startpagina en het profiel blijven open. */
export function protectedDecision(input: ReadyInput): ReadyDecision {
  if (mustVerifyEmail(input.person) && !emailAccepted(input)) {
    return {
      ok: false,
      kind: "email",
      message: "Bevestig eerst je schoolmail in je profiel. Microsoft 365 telt als bevestigd adres. Je blijft aangemeld.",
    };
  }
  if (!mustUseMfa(input.person)) return { ok: true };
  if (input.microsoft) return { ok: true };
  if (!input.enrolled) {
    return {
      ok: false,
      kind: "mfa-setup",
      message: "Stel eerst de authenticator in via je profiel. Je blijft aangemeld. Punten, zorg, rapporten en beheer blijven dicht tot dat klaar is.",
    };
  }
  if (!input.sessionFresh) {
    return {
      ok: false,
      kind: "mfa-code",
      message: "Vul de code uit je authenticator in. Die blijft 4 uur geldig op dit toestel.",
    };
  }
  return { ok: true };
}

/** Bestaande beheerder blijft. Alleen een lege installatie krijgt de eigenaar als beheerder. */
export function ownerInstall(hasRole: boolean): "keep" | "grant" {
  return hasRole ? "keep" : "grant";
}

export const LOGIN_LIMIT = 8;
export const CODE_LIMIT = 8;

export function loginBlocked(failures: number): boolean {
  return failures >= LOGIN_LIMIT;
}

export function loginBlockMessage(): string {
  return "Dit wachtwoord klopte te vaak niet. Wacht 15 minuten, of vraag een nieuw wachtwoord. Je account blijft bestaan.";
}

export function codeFailure(attemptsSoFar: number): { lockCode: boolean; message: string } {
  const next = attemptsSoFar + 1;
  if (next >= CODE_LIMIT) {
    return {
      lockCode: true,
      message: "Te veel verkeerde codes. Vraag een nieuwe mail. Je account is niet geblokkeerd.",
    };
  }
  const left = CODE_LIMIT - next;
  return {
    lockCode: false,
    message: `Die code klopt niet. Je kunt het nog ${left} keer proberen. Je account blijft bestaan.`,
  };
}
