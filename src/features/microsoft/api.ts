import { createServerFn } from "@tanstack/react-start";
import { requireAdmin } from "@/features/admin/access";
import { ensureSchoolSchema } from "@/features/profile/schema";
import { authMiddleware } from "@/lib/auth/middleware";

export const getMicrosoftReady = createServerFn({ method: "GET" }).handler(async () => {
  const { microsoftReady } = await import("./flow.server");
  return microsoftReady();
});

export const getMicrosoftSettings = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await ensureSchoolSchema();
    await requireAdmin(context.userId);
    const { microsoftSettings } = await import("./flow.server");
    return microsoftSettings();
  });

export const getMicrosoftPlaces = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async () => {
    await ensureSchoolSchema();
    const { microsoftPlaces } = await import("./flow.server");
    return microsoftPlaces();
  });

export const saveMicrosoftSettings = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { tenant?: string; clientId?: string; secret?: string; enabled?: boolean; sharepoint?: string; teams?: string }) => ({
    tenant: typeof input.tenant === "string" ? input.tenant.trim().slice(0, 80) : "",
    clientId: typeof input.clientId === "string" ? input.clientId.trim().slice(0, 80) : "",
    secret: typeof input.secret === "string" ? input.secret.trim().slice(0, 200) : "",
    enabled: Boolean(input.enabled),
    sharepoint: typeof input.sharepoint === "string" ? input.sharepoint.trim().slice(0, 400) : "",
    teams: typeof input.teams === "string" ? input.teams.trim().slice(0, 400) : "",
  }))
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    await requireAdmin(context.userId);
    const { saveMicrosoftSettings: save } = await import("./flow.server");
    await save(data);
  });
