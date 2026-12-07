import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { guideAudience, visibleChapters } from "./chapters.ts";
import { articlesFor, fullArticles } from "./full.ts";

describe("handleiding per rol", () => {
  it("kiest de handleiding van wie is aangemeld", () => {
    assert.equal(guideAudience({ staff: false, contact: false }), "leerling");
    assert.equal(guideAudience({ staff: false, contact: true }), "ouder");
    assert.equal(guideAudience({ staff: true, contact: true }), "leerkracht");
  });

  it("verbergt beheer voor een gewone leerkracht", () => {
    const plain = visibleChapters("leerkracht", false).map((chapter) => chapter.group);
    const admin = visibleChapters("leerkracht", true).map((chapter) => chapter.id);
    assert.equal(plain.includes("Alleen beheer"), false);
    assert.equal(admin.includes("beheer"), true);
    assert.equal(visibleChapters("leerling", true).some((chapter) => chapter.group === "Alleen beheer"), false);
  });

  it("houdt beheer uit de uitgebreide handleiding van een leerkracht", () => {
    assert.equal(articlesFor(false).some((article) => article.admin), false);
    assert.equal(articlesFor(true).length, fullArticles.length);
    assert.equal(articlesFor(true).some((article) => article.id === "rechten"), true);
    assert.equal(articlesFor(false).some((article) => article.id === "punten"), true);
  });
});
