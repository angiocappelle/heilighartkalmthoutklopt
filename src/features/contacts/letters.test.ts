import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { contactMail, dayAfter, isPastDay, parentLetters } from "./letters.ts";

describe("oudercontact", () => {
  it("wist alleen een datum die voorbij is", () => {
    assert.equal(isPastDay("2026-12-06", "2026-12-07"), true);
    assert.equal(isPastDay("2026-12-07", "2026-12-07"), false);
    assert.equal(isPastDay("2026-12-08", "2026-12-07"), false);
  });

  it("neemt de volgende dag, ook over de maandgrens", () => {
    assert.equal(dayAfter("2026-12-07"), "2026-12-08");
    assert.equal(dayAfter("2026-12-31"), "2027-01-01");
  });

  it("herinnert alleen wie nog geen uur heeft, één mail per adres", () => {
    const letters = parentLetters([
      { email: "A@school.be", name: "Anna", child: "Lena", className: "1A", studentId: "s1", booked: false },
      { email: "a@school.be", name: "Anna", child: "Milan", className: "1A", studentId: "s2", booked: true },
      { email: "piet@school.be", name: "Piet", child: "Noah", className: "2B", studentId: "s3", booked: true },
    ]);
    assert.equal(letters.length, 2);
    const anna = letters.find((letter) => letter.email === "a@school.be");
    assert.deepEqual(anna?.waiting, ["Lena (1A)"]);
    assert.equal(letters.filter((letter) => letter.waiting.length > 0).length, 1);
    const copy = contactMail("remind", anna!, { title: "Avond", occursOn: "2026-12-10", startsAt: "17:00", endsAt: "20:00" }, "https://school.example/oudercontact");
    assert.match(copy.text, /Lena \(1A\)/);
    assert.doesNotMatch(copy.text, /Noah/);
  });
});
