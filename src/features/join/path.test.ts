import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { outlookPath } from "./path.ts";

describe("aanmelden via Outlook", () => {
  it("laat een gekende leerling meteen binnen", () => {
    assert.equal(outlookPath(true, false), "in");
  });

  it("houdt een onbekende tegen tot een beheerder toelaat", () => {
    assert.equal(outlookPath(false, false), "ask");
    assert.equal(outlookPath(false, true), "wait");
  });
});
