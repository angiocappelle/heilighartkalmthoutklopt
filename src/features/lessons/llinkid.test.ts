import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  canSyncOfficialGoals,
  decidePlan,
  goalFitsPlan,
  graadKey,
  keepStamp,
  matchPlans,
  officialSourceUrl,
  openPlanVersion,
  plansForSchool,
  plansForSubject,
  previewGoalImport,
  statusAfterImport,
  subjectLinkStatus,
  subjectStatusText,
  suggestPlans,
  type ExistingGoal,
  type StoredPlan,
} from "./llinkid.ts";

function plan(patch: Partial<StoredPlan> & Pick<StoredPlan, "id" | "subjectName">): StoredPlan {
  return {
    schoolId: "school",
    subjectId: "",
    graad: "",
    stroom: "",
    finaliteit: "",
    richting: "",
    title: patch.subjectName,
    planCode: "",
    versionLabel: "",
    validFrom: "",
    validUntil: "",
    sourceUrl: "https://llinkid.be/leerplan",
    status: "bron",
    active: true,
    supersededBy: "",
    goalCount: 0,
    ...patch,
  };
}

function lesson(patch: Partial<StoredPlan> = {}) {
  return {
    schoolId: "school",
    subjectId: "",
    subjectName: "Wiskunde",
    graad: "1",
    stroom: "",
    finaliteit: "",
    richting: "",
    ...patch,
  };
}

describe("leerplankoppeling", () => {
  it("kent hetzelfde vak twee leerplannen, per school gescheiden", () => {
    const own = plan({ id: "a", subjectName: "Wiskunde", subjectId: "wis", graad: "1" });
    const other = plan({ id: "b", schoolId: "andere-school", subjectName: "Wiskunde", subjectId: "wis", graad: "1", title: "Andere school" });
    const hit = matchPlans([own, other], lesson({ subjectId: "wis" }));
    assert.equal(hit.kind, "one");
    if (hit.kind === "one") assert.equal(hit.plan.id, "a");
    assert.deepEqual(plansForSchool([own, other], "andere-school").map((row) => row.id), ["b"]);
    assert.deepEqual(plansForSchool([own, other], "school").map((row) => row.id), ["a"]);
  });

  it("koppelt hetzelfde vak per graad en past het niet toe op een andere graad", () => {
    const first = plan({ id: "g1", subjectName: "Wiskunde", graad: "1" });
    const second = plan({ id: "g2", subjectName: "Wiskunde", graad: "2" });
    const one = matchPlans([first, second], lesson({ graad: "1" }));
    const other = matchPlans([first, second], lesson({ graad: "2" }));
    const wrong = matchPlans([first], lesson({ graad: graadKey("5TW") }));
    assert.equal(one.kind, "one");
    assert.equal(other.kind, "one");
    if (one.kind === "one") assert.equal(one.plan.id, "g1");
    if (other.kind === "one") assert.equal(other.plan.id, "g2");
    assert.equal(wrong.kind, "none");
    assert.equal(graadKey("2de graad"), "2");
    assert.equal(graadKey("2"), "1");
  });

  it("houdt studierichtingen uit elkaar", () => {
    const latin = plan({ id: "lat", subjectName: "Geschiedenis", graad: "3", richting: "Latijn" });
    const eco = plan({ id: "eco", subjectName: "Geschiedenis", graad: "3", richting: "Economie" });
    const hit = matchPlans([latin, eco], lesson({ subjectName: "Geschiedenis", graad: "3", richting: "Latijn" }));
    const miss = matchPlans([latin], lesson({ subjectName: "Geschiedenis", graad: "3", richting: "Economie" }));
    assert.equal(hit.kind, "one");
    if (hit.kind === "one") assert.equal(hit.plan.id, "lat");
    assert.equal(miss.kind, "none");
  });

  it("hergebruikt één koppeling voor elke passende klas", () => {
    const shared = plan({ id: "wis", subjectName: "Wiskunde", subjectId: "wis", graad: "1" });
    const classA = matchPlans([shared], lesson({ subjectId: "wis", graad: "1" }));
    const classB = matchPlans([shared], lesson({ subjectId: "wis", graad: "1", stroom: "" }));
    assert.equal(classA.kind, "one");
    assert.equal(classB.kind, "one");
    if (classA.kind === "one" && classB.kind === "one") assert.equal(classA.plan.id, classB.plan.id);
  });

  it("gokt niet als meerdere leerplannen passen", () => {
    const broad = plan({ id: "alle", subjectName: "Wiskunde", graad: "" });
    const narrow = plan({ id: "eerste", subjectName: "Wiskunde", graad: "1" });
    const hit = matchPlans([broad, narrow], lesson({ graad: "1" }));
    assert.equal(hit.kind, "many");
    if (hit.kind === "many") assert.equal(hit.plans.length, 2);
  });

  it("weigert ontbrekende en ongeldige bronlinks", () => {
    assert.equal(officialSourceUrl("").ok, false);
    assert.equal(officialSourceUrl("http://llinkid.be/leerplan").ok, false);
    assert.equal(officialSourceUrl("https://127.0.0.1/leerplan").ok, false);
    assert.equal(officialSourceUrl("https://10.0.0.8/leerplan").ok, false);
    assert.equal(officialSourceUrl("https://169.254.169.254/latest").ok, false);
    assert.equal(officialSourceUrl("https://user:geheim@llinkid.be/a").ok, false);
    assert.equal(officialSourceUrl("https://llinkid.be.attacker.test/a").ok, false);
    assert.equal(officialSourceUrl("https://llinkid.be/leerplan/wis").ok, true);
    assert.equal(officialSourceUrl("https://pro.katholiekonderwijs.vlaanderen/leerplan").ok, true);
  });

  it("toont een importvoorbeeld en laat annuleren de bron ongemoeid", () => {
    const existing: ExistingGoal[] = [
      { id: "oud", code: "LL-1", doelCode: "1", titel: "Oud", omschrijving: "Oude tekst", rubriek: "", minimum: true, reviewState: "controle" },
      { id: "blijft", code: "LL-2", doelCode: "2", titel: "Blijft", omschrijving: "Zelfde", rubriek: "", minimum: true, reviewState: "controle" },
    ];
    const snapshot = structuredClone(existing);
    const preview = previewGoalImport(
      [
        { code: "LL-1", doelCode: "1", titel: "Nieuw", omschrijving: "Nieuwe tekst", rubriek: "", minimum: true },
        { code: "LL-1", doelCode: "1", titel: "Dubbel", omschrijving: "Nog eens", rubriek: "", minimum: true },
        { code: "LL-3", doelCode: "3", titel: "Extra", omschrijving: "Nieuw doel", rubriek: "Lezen", minimum: false },
        { code: "", doelCode: "", titel: "", omschrijving: "Zonder code", rubriek: "", minimum: true },
      ],
      existing,
    );
    assert.deepEqual(existing, snapshot);
    assert.deepEqual(preview.duplicates, ["LL-1"]);
    assert.equal(preview.changed[0]?.reviewState, "controle");
    assert.equal(preview.changed[0]?.after, "Nieuwe tekst");
    assert.equal(preview.created[0]?.code, "LL-3");
    assert.equal(preview.created[0]?.reviewState, "controle");
    assert.equal(preview.missing[0]?.code, "LL-2");
    assert.equal(preview.blocked.length, 1);
    assert.equal(preview.created.some((row) => row.reviewState !== "controle"), false);
  });

  it("houdt de versie op bestaande leskoppelingen bij een nieuwe versie", () => {
    const current = plan({ id: "v1", subjectName: "Wiskunde", versionLabel: "2024", status: "gecontroleerd", goalCount: 2 });
    const next = plan({ id: "v2", subjectName: "Wiskunde", versionLabel: "2026" });
    const links = [{ goalId: "g", planVersion: "2024" }];
    const moved = openPlanVersion(current, next, links);
    assert.equal(moved.previous.active, false);
    assert.equal(moved.previous.supersededBy, "v2");
    assert.equal(moved.next.status, "bron");
    assert.equal(moved.links[0]?.planVersion, "2024");
    assert.equal(links[0]?.planVersion, "2024");
  });

  it("laat twee leerplannen in dezelfde context naast elkaar en wisselt enkel dezelfde code van versie", () => {
    const basis = plan({ id: "basis", subjectId: "wis", subjectName: "Wiskunde", graad: "1", planCode: "WIS-A", versionLabel: "2024" });
    const extra = plan({ id: "extra", subjectId: "wis", subjectName: "Wiskunde", graad: "1", planCode: "WIS-B", versionLabel: "2024", title: "Statistiek" });
    const decision = decidePlan([basis], {
      subjectId: "wis",
      graad: "1",
      stroom: "",
      finaliteit: "",
      richting: "",
      planCode: "WIS-B",
      title: "Statistiek",
      versionLabel: "2024",
      sourceUrl: "https://llinkid.be/leerplan",
    });
    assert.equal(decision.kind, "alongside");
    const both = matchPlans([basis, extra], lesson({ subjectId: "wis", graad: "1" }));
    assert.equal(both.kind, "many");
    const version = decidePlan([basis], {
      subjectId: "wis",
      graad: "1",
      stroom: "",
      finaliteit: "",
      richting: "",
      planCode: "WIS-A",
      title: "Wiskunde",
      versionLabel: "2026",
      sourceUrl: "https://llinkid.be/leerplan",
    });
    assert.equal(version.kind, "version");
    if (version.kind === "version") {
      const moved = openPlanVersion(version.previous, plan({ id: "v2", subjectName: "Wiskunde", versionLabel: "2026" }), [{ goalId: "g", planVersion: "2024" }]);
      assert.equal(moved.previous.active, false);
      assert.equal(moved.links[0]?.planVersion, "2024");
      assert.equal(extra.active, true);
    }
  });

  it("past een leerplan niet toe op een klas waarvoor het niet geldt", () => {
    const first = plan({ id: "g1", subjectName: "Wiskunde", graad: "1" });
    const hit = matchPlans([first], lesson({ graad: "1" }));
    const wrong = matchPlans([first], lesson({ graad: "3" }));
    assert.equal(goalFitsPlan(hit, "g1").ok, true);
    assert.equal(goalFitsPlan(wrong, "g1").ok, false);
    assert.equal(goalFitsPlan({ kind: "none" }, "").ok, true);
    assert.equal(goalFitsPlan({ kind: "none" }, "g1").ok, false);
    const many = matchPlans([first, plan({ id: "breed", subjectName: "Wiskunde" })], lesson({ graad: "1" }));
    assert.equal(many.kind, "many");
    assert.equal(goalFitsPlan(many, "g1").ok, true);
    assert.equal(goalFitsPlan(many, "ander").ok, false);
  });

  it("bewaart de vastgelegde versie en maakt de startset niet officieel", () => {
    assert.deepEqual(keepStamp({ planId: "v1", version: "2024" }, { planId: "v1", version: "2026" }), { planId: "v1", version: "2024" });
    assert.equal(statusAfterImport({ created: 2, changed: 0, lapsed: 0, unchanged: 0, previous: "gecontroleerd" }), "controle");
    assert.equal(statusAfterImport({ created: 0, changed: 0, lapsed: 0, unchanged: 3, previous: "gecontroleerd" }), "gecontroleerd");
    assert.equal(subjectLinkStatus([]), "open");
    assert.equal(subjectStatusText([]), "Nog niet gekoppeld");
    assert.equal(canSyncOfficialGoals().ok, false);
    assert.equal(suggestPlans({ subjectName: "Wiskunde", graad: "1", stroom: "B", finaliteit: "" }).length, 0);
    const movement = suggestPlans({ subjectName: "Lichamelijke opvoeding", graad: "1", stroom: "", finaliteit: "" });
    assert.equal(movement[0]?.code, "I-II-III-LiOp");
    assert.equal(suggestPlans({ subjectName: "Artistieke vorming", graad: "1", stroom: "", finaliteit: "" }).length, 0);
    assert.equal(suggestPlans({ subjectName: "Artistieke vorming", graad: "2", stroom: "", finaliteit: "" })[0]?.code, "II-III-ArVo-ddaa");
    const own = plan({ id: "a", subjectId: "wis", subjectName: "Wiskunde", graad: "1" });
    const other = plan({ id: "b", subjectId: "wis", subjectName: "Wiskunde", graad: "2" });
    assert.deepEqual(plansForSubject([own, other], { schoolId: "school", subjectId: "wis", subjectName: "Wiskunde" }).map((row) => row.id), ["a", "b"]);
  });
});
