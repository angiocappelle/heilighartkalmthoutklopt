import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { crossesSplit, derivativeAt, findExtrema, findIntersections, findZeros, integrate, linearRegression, plotSegments, quadraticRegression, sampleExpression, summarize } from "./analyze.ts";
import { evaluate } from "./engine.ts";
import { isBlank, mayUseCalculator, pickWorkspace, sanitizeBody, emptyBody, type CalcBody } from "./model.ts";

function val(input: string, angle: "deg" | "rad" = "deg") {
  const result = evaluate(input, { angle });
  assert.equal(result.ok, true, result.ok ? "" : result.error);
  if (!result.ok) throw new Error("unreachable");
  return result;
}

describe("rekentoestel", () => {
  it("respecteert voorrang en haakjes", () => {
    assert.equal(val("2+3*4").value, 14);
    assert.equal(val("(2+3)*4").value, 20);
    assert.equal(val("2+3×4").value, 14);
  });

  it("rekent -2^2 als -4 en (-2)^2 als 4", () => {
    const minus = val("-2^2");
    assert.equal(minus.value, -4);
    assert.equal(minus.exact?.n, "-4");
    assert.equal(val("(-2)^2").value, 4);
  });

  it("kent graden en radialen", () => {
    assert.ok(Math.abs(val("sin(30)", "deg").value - 0.5) < 1e-9);
    assert.ok(Math.abs(val("sin(pi/6)", "rad").value - 0.5) < 1e-9);
  });

  it("houdt breuken exact", () => {
    const sum = val("1/2+1/3");
    assert.equal(sum.display, "5/6");
    assert.equal(sum.approximate, false);
    const decimal = val("0,5+0,2");
    assert.equal(decimal.exact, null);
    assert.equal(decimal.approximate, true);
  });

  it("weigert deling door nul en een logaritme buiten het domein", () => {
    const zero = evaluate("1/0");
    assert.equal(zero.ok, false);
    if (!zero.ok) assert.match(zero.error, /nul/);
    assert.equal(evaluate("ln(0)").ok, false);
    assert.equal(evaluate("log(-2)").ok, false);
    assert.equal(evaluate("wortel(-4)").ok, false);
  });

  it("laat 2x en een decimale komma toe", () => {
    assert.equal(val("2(3+1)").value, 8);
    const withX = evaluate("2x+1", { x: 4 });
    assert.equal(withX.ok && withX.value, 9);
    assert.ok(Math.abs(val("3,14").value - 3.14) < 1e-12);
    const logged = evaluate("log(8; 2)");
    assert.equal(logged.ok, true);
    if (logged.ok) assert.equal(logged.value, 3);
  });

  it("vindt nulpunten, snijpunten en een minimum", () => {
    const zeros = findZeros("x^2-4", -5, 5, "rad");
    assert.equal(zeros.points.length, 2);
    assert.ok(Math.abs(zeros.points[0].x + 2) < 1e-4);
    assert.ok(Math.abs(zeros.points[1].x - 2) < 1e-4);
    const cuts = findIntersections("x^2", "2x", -1, 4, "rad");
    assert.equal(cuts.points.length, 2);
    assert.ok(cuts.points.some((point) => Math.abs(point.x) < 1e-4 && Math.abs(point.y) < 1e-4));
    assert.ok(cuts.points.some((point) => Math.abs(point.x - 2) < 1e-3 && Math.abs(point.y - 4) < 1e-3));
    const extrema = findExtrema("x^2", -2, 2, "rad");
    assert.ok(extrema.points.some((point) => point.kind === "minimum" && Math.abs(point.x) < 1e-2 && Math.abs(point.y) < 1e-3));
  });

  it("benadert een integraal en een afgeleide", () => {
    const area = integrate("x^2", 0, 1, "rad");
    assert.equal(area.ok, true);
    if (area.ok) assert.ok(Math.abs(area.value - 1 / 3) < 1e-6);
    const slope = derivativeAt("x^2", 3, "rad");
    assert.equal(slope.ok, true);
    if (slope.ok) assert.ok(Math.abs(slope.value - 6) < 1e-4);
  });

  it("rekent lineaire regressie en statistiek", () => {
    const fit = linearRegression([{ x: 1, y: 3 }, { x: 2, y: 5 }, { x: 3, y: 7 }]);
    assert.ok(!("error" in fit));
    if (!("error" in fit)) {
      assert.ok(Math.abs(fit.a - 2) < 1e-9);
      assert.ok(Math.abs(fit.b - 1) < 1e-9);
    }
    const quad = quadraticRegression([{ x: 0, y: 1 }, { x: 1, y: 2 }, { x: 2, y: 5 }]);
    assert.ok(!("error" in quad));
    if (!("error" in quad)) {
      assert.ok(Math.abs(quad.a - 1) < 1e-8);
      assert.ok(Math.abs(quad.b) < 1e-8);
      assert.ok(Math.abs(quad.c - 1) < 1e-8);
    }
    const stats = summarize([1, 2, 3, 4]);
    assert.ok(!("error" in stats));
    if (!("error" in stats)) {
      assert.equal(stats.n, 4);
      assert.equal(stats.mean, 2.5);
      assert.equal(stats.median, 2.5);
      assert.equal(stats.min, 1);
      assert.equal(stats.max, 4);
      assert.ok(Math.abs(stats.population - Math.sqrt(1.25)) < 1e-12);
      assert.ok(stats.sample !== null && Math.abs(stats.sample - Math.sqrt(5 / 3)) < 1e-12);
    }
  });

  it("verbindt de takken van 1/x niet", () => {
    const points = sampleExpression("1/x", -2, 2, 401, "rad");
    const segments = plotSegments(points, -10, 10);
    assert.equal(crossesSplit(segments, 0), false);
    assert.ok(segments.length >= 2);
  });

  it("laat een lege lokale werkruimte de server niet overschrijven", () => {
    const body = emptyBody();
    body.expression = "2+2";
    const server = { revision: 3, updatedAt: 100, body };
    const localBody = emptyBody();
    const picked = pickWorkspace({
      userId: "a",
      server,
      local: { userId: "a", revision: 4, updatedAt: 200, body: localBody },
    });
    assert.equal(picked.source, "server");
    assert.equal(picked.workspace.body.expression, "2+2");
    const other = pickWorkspace({
      userId: "a",
      server,
      local: { userId: "b", revision: 9, updatedAt: 999, body: { ...body, expression: "9" } },
    });
    assert.equal(other.workspace.body.expression, "2+2");
    const offline = pickWorkspace({
      userId: "a",
      server,
      local: { userId: "a", revision: 3, updatedAt: 250, body: { ...body, expression: "3*3" } },
    });
    assert.equal(offline.source, "local");
    assert.equal(offline.workspace.body.expression, "3*3");
  });

  it("houdt het rekentoestel weg bij een account dat alleen ouder is", () => {
    assert.equal(mayUseCalculator({ student: true, teacher: false, staff: false, guardian: false }), true);
    assert.equal(mayUseCalculator({ student: false, teacher: true, staff: false, guardian: true }), true);
    assert.equal(mayUseCalculator({ student: false, teacher: false, staff: true, guardian: false }), true);
    assert.equal(mayUseCalculator({ student: false, teacher: false, staff: false, guardian: true }), false);
    assert.equal(mayUseCalculator({ student: false, teacher: false, staff: false, guardian: false }), true);
  });

  it("neemt geen gebruikers-id over uit de opgeslagen rekenwerkruimte", () => {
    const dirty = {
      userId: "iemand-anders",
      expression: "1+1",
      history: [{ expression: "1+1", display: "2", approximate: false, answer: { value: 2, exact: { n: "2", d: "1" } } }],
      functions: [{ expression: "x^2", visible: true }],
    };
    const clean = sanitizeBody(dirty);
    assert.ok(!("error" in clean));
    if (!("error" in clean)) {
      assert.equal(clean.expression, "1+1");
      assert.equal(JSON.stringify(clean).includes("iemand-anders"), false);
      assert.equal(isBlank(clean), false);
    }
    const huge = sanitizeBody({ expression: "x".repeat(5000) });
    assert.ok(!("error" in huge) || huge.error.length > 0);
    const blank = emptyBody();
    assert.equal(isBlank(blank), true);
    const typed = clean as CalcBody;
    assert.equal(typed.functions.length, 6);
  });
});
