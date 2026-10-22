import { createServerFn } from "@tanstack/react-start";
import { requireAdmin } from "@/features/admin/access";
import { ensureSchoolSchema } from "@/features/profile/schema";
import { authMiddleware } from "@/lib/auth/middleware";

const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export const issueSignupCodes = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await ensureSchoolSchema();
    const sql = await requireAdmin(context.userId);
    const { randomInt } = await import("node:crypto");
    const { hashClaim } = await import("@/features/profile/claims.server");
    const freshCode = () => {
      let value = "";
      for (let index = 0; index < 8; index += 1) value += alphabet[randomInt(alphabet.length)];
      return `${value.slice(0, 4)}-${value.slice(4)}`;
    };
    const people = await sql<{ email: string; name: string }>`
      select lower(email) as email, trim(first_name || ' ' || last_name) as name
      from students
      where email <> '' and user_id is null
      union
      select lower(email), trim(first_name || ' ' || last_name)
      from teachers
      where email <> '' and user_id is null
      union
      select lower(email), name
      from guardians
      where email <> '' and user_id is null
      order by name
      limit 400
    `;
    const issued: { email: string; name: string; code: string }[] = [];
    for (const person of people) {
      if (!person.email.includes("@")) continue;
      const code = freshCode();
      await sql`
        insert into signup_claims (email, code_hash)
        values (${person.email}, ${hashClaim(code)})
        on conflict (email) do update set code_hash = excluded.code_hash, created_at = now()
      `;
      issued.push({ email: person.email, name: person.name, code });
    }
    return issued;
  });
