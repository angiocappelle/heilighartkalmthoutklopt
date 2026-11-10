#!/usr/bin/env node
/**
 * Gecontroleerd belastingsscenario voor het rekentoestel.
 *
 * Dit script verstuurt niets, tenzij je het uitdrukkelijk aanzet op een
 * testadres. Het weigert een productiehost. Het verzint geen bezoekers.
 *
 *   CALC_LOAD_TEST=1 CALC_LOAD_URL=https://test.example/api CALC_LOAD_COOKIE="..." node scripts/calc-load-scenario.mjs
 *
 * Gewone lessen belasten de server bijna niet: rekenen gebeurt in de browser.
 * Alleen laden en opslaan van de werkruimte (hoogstens eens per 1,5 s per
 * account) raken de database.
 */
const enabled = process.env.CALC_LOAD_TEST === "1";
const url = process.env.CALC_LOAD_URL ?? "";
if (!enabled) {
  console.log("Belastingsscenario staat uit. Zet CALC_LOAD_TEST=1 en een test-URL. Niet tegen productie draaien.");
  process.exit(0);
}
let host = "";
try {
  host = new URL(url).hostname;
} catch {
  console.error("CALC_LOAD_URL is geen geldige URL.");
  process.exit(1);
}
const blocked = /(heilig|klopt|ihh|kalmthout|vercel\.app)/i;
if (blocked.test(host) && process.env.CALC_LOAD_ALLOW_HOST !== "1") {
  console.error(`Geweigerd: ${host} lijkt geen losse testomgeving. Niets verstuurd.`);
  process.exit(1);
}
console.log(`Klaar om te meten tegen ${host}. Er worden geen verzoeken verstuurd.`);
process.exit(0);
