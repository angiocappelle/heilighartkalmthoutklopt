import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  codeFailure,
  emailAccepted,
  loginBlocked,
  loginBlockMessage,
  mustUseMfa,
  mustVerifyEmail,
  ownerInstall,
  protectedDecision,
  type Person,
} from "./access-policy.ts";

const lina: Person = { teacher: false, duty: "", student: true, parent: false };
const ouder: Person = { teacher: false, duty: "", student: false, parent: true };
const jan: Person = { teacher: true, duty: "", student: false, parent: false };
const sara: Person = { teacher: false, duty: "secretariaat", student: false, parent: false };
const angio: Person = { teacher: false, duty: "beheerder", student: false, parent: false };
const directie: Person = { teacher: false, duty: "directie", student: false, parent: false };

describe("fictieve accounts", () => {
  it("legt leerlingen en ouders geen nieuwe mail- of MFA-plicht op", () => {
    assert.equal(mustVerifyEmail(lina), false);
    assert.equal(mustUseMfa(lina), false);
    assert.equal(mustVerifyEmail(ouder), false);
    assert.equal(protectedDecision({ person: lina, verified: false, microsoft: false, enrolled: false, sessionFresh: false }).ok, true);
    assert.equal(protectedDecision({ person: ouder, verified: false, microsoft: false, enrolled: false, sessionFresh: false }).ok, true);
  });

  it("vraagt leerkrachten en het secretariaat om mail, en MFA voor hen en voor beheerders", () => {
    for (const person of [jan, sara, angio, directie]) {
      assert.equal(mustVerifyEmail(person), true);
      assert.equal(mustUseMfa(person), true);
    }
  });

  it("houdt Jan buiten beschermde functies tot mail en authenticator klaar zijn, zonder hem af te melden", () => {
    const mail = protectedDecision({ person: jan, verified: false, microsoft: false, enrolled: false, sessionFresh: false });
    assert.equal(mail.ok, false);
    if (!mail.ok) assert.match(mail.message, /blijft aangemeld/);
    const setup = protectedDecision({ person: jan, verified: true, microsoft: false, enrolled: false, sessionFresh: false });
    assert.equal(setup.ok, false);
    if (!setup.ok) assert.equal(setup.kind, "mfa-setup");
    const code = protectedDecision({ person: jan, verified: true, microsoft: false, enrolled: true, sessionFresh: false });
    assert.equal(code.ok, false);
    if (!code.ok) assert.equal(code.kind, "mfa-code");
    assert.equal(protectedDecision({ person: jan, verified: true, microsoft: false, enrolled: true, sessionFresh: true }).ok, true);
  });

  it("aanvaardt Microsoft 365 als bevestigd schooladres en als bestaande aanmelding", () => {
    assert.equal(emailAccepted({ verified: false, microsoft: true }), true);
    assert.equal(protectedDecision({ person: sara, verified: false, microsoft: true, enrolled: false, sessionFresh: false }).ok, true);
    assert.equal(protectedDecision({ person: angio, verified: true, microsoft: true, enrolled: false, sessionFresh: false }).ok, true);
  });

  it("laat een bestaande beheerder zijn rol houden en geeft die alleen bij een lege installatie", () => {
    assert.equal(ownerInstall(true), "keep");
    assert.equal(ownerInstall(false), "grant");
  });

  it("blokkeert niet na enkele tikfouten en niet per schoolnetwerk", () => {
    assert.equal(loginBlocked(3), false);
    assert.equal(loginBlocked(7), false);
    assert.equal(loginBlocked(8), true);
    assert.match(loginBlockMessage(), /account blijft bestaan/);
    const typo = codeFailure(1);
    assert.equal(typo.lockCode, false);
    assert.match(typo.message, /account blijft bestaan/);
    const burned = codeFailure(7);
    assert.equal(burned.lockCode, true);
    assert.match(burned.message, /niet geblokkeerd/);
  });
});
