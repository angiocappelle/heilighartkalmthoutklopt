import { createServerFn } from "@tanstack/react-start";
import { recentAudit, type AuditLine } from "@/features/audit/log";
import { ensureSchoolSchema } from "@/features/profile/schema";
import { authMiddleware } from "@/lib/auth/middleware";

export type { AuditLine };

export const getAuditLog = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<AuditLine[]> => {
    await ensureSchoolSchema();
    const { requireAdmin } = await import("@/features/admin/access");
    const sql = await requireAdmin(context.userId);
    return recentAudit(sql);
  });
