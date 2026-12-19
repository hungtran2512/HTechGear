import prisma from "./prisma";

export interface AuditLogInput {
  actorId?: string | null;
  actorEmail: string;
  actorRole: string;
  action: string;
  entityType: string;
  entityId?: string | null;
  details?: Record<string, unknown> | string;
  ipAddress?: string | null;
}

export async function logAudit(input: AuditLogInput): Promise<void> {
  try {
    const detailsJson =
      typeof input.details === "string"
        ? input.details
        : JSON.stringify(input.details ?? {});

    await prisma.auditLog.create({
      data: {
        actorId: input.actorId ?? null,
        actorEmail: input.actorEmail,
        actorRole: input.actorRole,
        action: input.action,
        entityType: input.entityType,
        entityId: input.entityId ?? null,
        detailsJson,
        ipAddress: input.ipAddress ?? null,
      },
    });
  } catch (error) {
    console.error("[AuditLog] Failed to record audit log:", error);
  }
}
