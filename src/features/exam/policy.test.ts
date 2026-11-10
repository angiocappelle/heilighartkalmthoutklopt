import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { emptyBody } from "../calculator/model.ts";
import {
  applyPreset,
  decideAccess,
  examStorageKey,
  isForeignExamKey,
  liveStatus,
  lockHolds,
  mayEnd,
  mayJoin,
  mayStart,
  normalizeCode,
  overlapMessage,
  presetAllows,
  statusLabel,
  validCode,
} from "./policy.ts";

describe("toetsmodus", () => {
  it("houdt een leerling binnen de toets, ook na opnieuw aanmelden of een rechtstreekse aanvraag", () => {
    const locked = { locked: true, lane: false, isTeacher: false, isAdmin: false, ownsSession: false, clientSaysAdmin: false };
    assert.equal(decideAccess({ ...locked, action: "platform" }), "deny");
    assert.equal(decideAccess({ ...locked, action: "exam" }), "deny");
    assert.equal(decideAccess({ ...locked, action: "end" }), "deny");
    assert.equal(decideAccess({ ...locked, action: "start" }), "deny");
    assert.equal(decideAccess({ ...locked, lane: true, action: "exam" }), "allow");
    assert.equal(decideAccess({ ...locked, lane: true, action: "platform" }), "deny");
  });

  it("laat een leerling de sessie niet zelf beëindigen en negeert een beheerdersvlag", () => {
    assert.equal(mayEnd({ actorId: "leerling", ownerId: "leerkracht", isAdmin: false, clientSaysAdmin: true }), false);
    assert.equal(decideAccess({ locked: true, lane: true, isTeacher: false, isAdmin: false, ownsSession: false, action: "end", clientSaysAdmin: true }), "deny");
    assert.equal(mayEnd({ actorId: "leerkracht", ownerId: "leerkracht", isAdmin: false }), true);
    assert.equal(mayEnd({ actorId: "beheer", ownerId: "leerkracht", isAdmin: true }), true);
  });

  it("houdt leerkrachten buiten de blokkade en laat hen wel starten voor hun klas", () => {
    assert.equal(decideAccess({ locked: false, lane: false, isTeacher: true, isAdmin: false, ownsSession: true, action: "platform" }), "allow");
    assert.equal(decideAccess({ locked: false, lane: false, isTeacher: true, isAdmin: false, ownsSession: false, action: "start" }), "allow");
    assert.equal(mayStart({ isAdmin: false, teachesClass: false, clientSaysAdmin: true }), false);
    assert.equal(mayStart({ isAdmin: true, teachesClass: false }), true);
    assert.equal(decideAccess({ locked: false, lane: false, isTeacher: false, isAdmin: false, ownsSession: false, action: "end" }), "deny");
  });

  it("laat een code alleen toe samen met klaslidmaatschap", () => {
    assert.equal(mayJoin({ codeOk: true, onRoster: false, sessionActive: true }), false);
    assert.equal(mayJoin({ codeOk: true, onRoster: true, sessionActive: false }), false);
    assert.equal(mayJoin({ codeOk: false, onRoster: true, sessionActive: true }), false);
    assert.equal(mayJoin({ codeOk: true, onRoster: true, sessionActive: true }), true);
    assert.equal(normalizeCode(" ab-12 "), "AB12");
    assert.equal(validCode("AB23CD"), true);
    assert.equal(validCode("AB"), false);
  });

  it("geeft niemand vrij door de klok, de geplande eindtijd of een weggevallen verbinding", () => {
    const planned = Date.parse("2026-11-09T10:00:00Z");
    assert.equal(lockHolds("active", planned + 60_000, planned), true);
    assert.equal(lockHolds("active", planned - 60_000, planned), true);
    assert.equal(lockHolds("ended", planned - 60_000, planned), false);
    assert.equal(liveStatus({ done: false, lastSeen: null, now: 1_000 }), "wacht");
    assert.equal(liveStatus({ done: false, lastSeen: 1_000, now: 10_000 }), "aan");
    assert.equal(liveStatus({ done: false, lastSeen: 1_000, now: 40_000 }), "onzeker");
    assert.equal(liveStatus({ done: true, lastSeen: 39_000, now: 40_000 }), "klaar");
    assert.equal(statusLabel("aan"), "Aangesloten");
    assert.match(overlapMessage([{ name: "Lisa", title: "H4" }]), /Lisa/);
  });

  it("scheidt toetswerk van de gewone werkruimte en van een ander account", () => {
    const key = examStorageKey("leerling-a", "sessie-1");
    assert.equal(key.includes("klopt-calc"), false);
    assert.notEqual(key, examStorageKey("leerling-b", "sessie-1"));
    assert.equal(isForeignExamKey(examStorageKey("leerling-b", "sessie-1"), "leerling-a"), true);
    assert.equal(isForeignExamKey("klopt-calc-v1:leerling-a", "leerling-a"), false);
    const body = emptyBody();
    body.expression = "2+3";
    body.history = [{ expression: "2+3", display: "5", approximate: false, answer: { value: 5, exact: { n: "5", d: "1" } } }];
    body.functions[0] = { expression: "x^2", color: body.functions[0].color, visible: true };
    body.statsText = "1;2";
    const scientific = applyPreset(body, "wetenschappelijk");
    assert.equal(scientific.expression, "2+3");
    assert.equal(scientific.history.length, 1);
    assert.equal(scientific.functions.every((fn) => fn.expression === ""), true);
    assert.equal(scientific.statsText, "");
    assert.equal(scientific.tab, "rekenen");
    assert.equal(presetAllows("wetenschappelijk").graph, false);
    assert.equal(presetAllows("grafisch").graph, true);
    assert.equal(applyPreset(body, "grafisch").functions[0].expression, "x^2");
  });
});
