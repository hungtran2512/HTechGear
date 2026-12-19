import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { exportDatabaseBackup, restoreDatabaseBackup, BackupPayload } from "@/lib/backup";
import { logAudit } from "@/lib/audit";
import { getClientIp, handleApiError } from "@/lib/api-helpers";

export async function GET(req: NextRequest) {
  try {
    const actor = await requireAdmin();
    const backup = await exportDatabaseBackup();

    await logAudit({
      actorId: actor.id,
      actorEmail: actor.email,
      actorRole: actor.role,
      action: "ADMIN_BACKUP_EXPORTED",
      entityType: "Backup",
      details: backup.counts,
      ipAddress: getClientIp(req),
    });

    const download = req.nextUrl.searchParams.get("download") === "1";
    if (download) {
      return new NextResponse(JSON.stringify(backup, null, 2), {
        status: 200,
        headers: {
          "Content-Type": "application/json",
          "Content-Disposition": `attachment; filename="htechgear-backup-${new Date().toISOString().slice(0, 10)}.json"`,
        },
      });
    }

    return NextResponse.json(backup);
  } catch (error) {
    return handleApiError(error, "GET /api/admin/backup");
  }
}

export async function POST(req: NextRequest) {
  try {
    const actor = await requireAdmin();
    const payload = (await req.json()) as BackupPayload;

    const result = await restoreDatabaseBackup(payload);

    await logAudit({
      actorId: actor.id,
      actorEmail: actor.email,
      actorRole: actor.role,
      action: "ADMIN_BACKUP_RESTORED",
      entityType: "Backup",
      details: result.restored,
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({
      success: true,
      ...result,
    });
  } catch (error) {
    return handleApiError(error, "POST /api/admin/backup");
  }
}
