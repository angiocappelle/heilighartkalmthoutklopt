import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { countedPoints, median, parseMarkInput, roundToRule, subjectResult, yearReport, yearTotal, defaultRule, type ScoreRule } from "./calc.ts";

const rule: ScoreRule = { ...defaultRule, dwShare: 40 };

describe("puntenboek", () => {
  it("rekent dagelijks werk en examen met de afgesproken verhouding", () => {
    const result = subjectResult([
      { kind: "quiz", score: 8, max: 10, weight: 1 },
      { kind: "exam", score: 14, max: 20, weight: 1 },
    ], rule);
    assert.equal(result.dw, 16);
    assert.equal(result.exam, 14);
    assert.equal(result.total, 14.8);
    assert.equal(result.provisional, false);
  });

  it("telt een afwezigheid niet als nul", () => {
    const result = subjectResult([
      { kind: "task", score: 10, max: 20, weight: 1 },
      { kind: "task", score: null, max: 20, weight: 1, status: "WA" },
      { kind: "task", score: 0, max: 20, weight: 1, status: "OA" },
    ], { ...defaultRule, dwShare: 100, noExam: true });
    assert.equal(result.total, 10);
  });

  it("zet letters om en slaat een examen over als het vak er geen heeft", () => {
    assert.equal(countedPoints({ score: null, letter: "G" }, 20), 16);
    assert.equal(countedPoints({ score: null, letter: "V" }, 20), 12);
    assert.equal(countedPoints({ score: null, letter: "ONV" }, 50), 20);
    const result = subjectResult([
      { kind: "practice", score: null, letter: "V", max: 20, weight: 2 },
      { kind: "exam", score: 0, max: 20, weight: 5 },
    ], { ...defaultRule, noExam: true, dwShare: 40 });
    assert.equal(result.exam, null);
    assert.equal(result.total, 12);
    assert.equal(result.provisional, false);
  });

  it("laat een ontbrekend examen voorlopig buiten de verhouding", () => {
    const result = subjectResult([{ kind: "synthesis", score: 15, max: 20, weight: 1 }], rule);
    assert.equal(result.total, 15);
    assert.equal(result.provisional, true);
  });

  it("rondt naar boven, beneden, tiende of geheel", () => {
    assert.equal(roundToRule(14.11, { ...defaultRule, roundMode: "up", roundTo: "tenth" }), 14.2);
    assert.equal(roundToRule(14.19, { ...defaultRule, roundMode: "down", roundTo: "tenth" }), 14.1);
    assert.equal(roundToRule(14.5, { ...defaultRule, roundMode: "math", roundTo: "whole" }), 15);
    assert.equal(roundToRule(14.2, { ...defaultRule, roundMode: "down", roundTo: "whole" }), 14);
  });

  it("weegt periodes in het jaartotaal", () => {
    assert.equal(yearTotal([{ value: 10, weight: 30 }, { value: 10, weight: 30 }, { value: 20, weight: 40 }], defaultRule), 14);
    assert.equal(median([3, 9, 4]), 4);
    assert.equal(median([3, 9]), 6);
  });

  it("telt op een jaarrapport de overgenomen punten en het examen", () => {
    const rule = { ...defaultRule, dwShare: 60 };
    const open = yearReport(rule, 12, []);
    assert.equal(open.total, 12);
    assert.equal(open.provisional, true);
    const withExam = yearReport(rule, 12, [{ kind: "exam", score: 16, max: 20, weight: 1 }]);
    assert.equal(withExam.dw, 12);
    assert.equal(withExam.exam, 16);
    assert.equal(withExam.total, 13.6);
    assert.equal(withExam.provisional, false);
    const permanent = yearReport({ ...rule, noExam: true, dwShare: 100 }, 15, [{ kind: "exam", score: 8, max: 20, weight: 1 }]);
    assert.equal(permanent.total, 15);
  });

  it("herkent codes in een cel", () => {
    assert.deepEqual(parseMarkInput(" wa "), { score: null, status: "WA", letter: "" });
    assert.deepEqual(parseMarkInput("onv"), { score: null, status: "", letter: "ONV" });
    assert.equal(parseMarkInput("12,5").score, 12.5);
    assert.equal(parseMarkInput("nee").error?.includes("cijfer"), true);
  });
});
