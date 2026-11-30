import { createServerFn } from "@tanstack/react-start";
import { requireAdmin } from "@/features/admin/access";
import { ensureSchoolSchema } from "@/features/profile/schema";
import { authMiddleware } from "@/lib/auth/middleware";

export const getSmartschoolReady = createServerFn({ method: "GET" }).handler(async () => {
  const { smartschoolReady } = await import("./flow.server");
  return smartschoolReady();
});

export const getSmartschoolSettings = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await ensureSchoolSchema();
    await requireAdmin(context.userId);
    const { smartschoolSettings } = await import("./flow.server");
    return smartschoolSettings();
  });

export const saveSmartschoolSettings = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { platform?: string; clientId?: string; secret?: string; enabled?: boolean }) => ({
    platform: typeof input.platform === "string" ? input.platform.trim().slice(0, 120) : "",
    clientId: typeof input.clientId === "string" ? input.clientId.trim().slice(0, 80) : "",
    secret: typeof input.secret === "string" ? input.secret.trim().slice(0, 200) : "",
    enabled: Boolean(input.enabled),
  }))
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    await requireAdmin(context.userId);
    const { saveSmartschoolSettings: save } = await import("./flow.server");
    await save(data);
  });
