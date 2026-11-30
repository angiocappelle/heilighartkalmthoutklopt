import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { smartschoolHost } from "./host.ts";

describe("Smartschool-adres", () => {
  it("aanvaardt het platform van de school", () => {
    assert.equal(smartschoolHost("https://hhart.smartschool.be/OAuth"), "hhart.smartschool.be");
  });

  it("weigert een ander adres", () => {
    assert.throws(() => smartschoolHost("http://127.0.0.1"));
    assert.throws(() => smartschoolHost("school.example.be"));
  });
});
