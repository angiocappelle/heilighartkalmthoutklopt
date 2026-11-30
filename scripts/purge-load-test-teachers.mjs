import pg from "pg";
import { countLoadTestPurge, loadTestTeacherIds, purgeTeachers } from "../src/features/teachers/purge.ts";

const url = process.env.DATABASE_URL?.trim();
if (!url) {
  console.error("Geen DATABASE_URL. Er is niets geteld en niets gewist.");
  process.exit(2);
}

const client = new pg.Client({ connectionString: url });
await client.connect();

function asSql(bound) {
  const run = async (text, params = []) => (await bound.query(text, params)).rows;
  const sql = async (strings, ...values) => {
    let text = strings[0] ?? "";
    for (let i = 0; i < values.length; i += 1) text += `$${i + 1}${strings[i + 1] ?? ""}`;
    return run(text, values);
  };
  sql.query = run;
  sql.transaction = async (fn) => {
    await client.query("begin");
    try {
      const value = await fn(sql);
      await client.query("commit");
      return value;
    } catch (error) {
      try {
        await client.query("rollback");
      } catch {
        // De oorspronkelijke fout telt.
      }
      throw error;
    }
  };
  return sql;
}

const sql = asSql(client);
const counts = await countLoadTestPurge(sql);
console.log("Telling, nog niets gewist:");
for (const [label, n] of Object.entries(counts)) console.log(`${label}\t${n}`);
if (!process.argv.includes("--confirm")) {
  console.log("Geen --confirm. DELETE is niet uitgevoerd.");
  await client.end();
  process.exit(0);
}
const ids = await loadTestTeacherIds(sql);
if (ids.length === 0) {
  console.log("Geen passende testdata. Niets gewist.");
  await client.end();
  process.exit(0);
}
const result = await purgeTeachers(sql, ids);
console.log(`Gewist: ${result.teachers} leerkrachten, ${result.users} accounts.`);
await client.end();
