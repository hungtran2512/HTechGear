import { NextRequest, NextResponse } from "next/server";
import { clearAuthCookie, getCurrentUser } from "@/lib/auth";
import { logAudit } from "@/lib/audit";
import { getClientIp, handleApiError } from "@/lib/api-helpers";

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    await clearAuthCookie();

    if (user) {
      await logAudit({
        actorId: user.id,
        actorEmail: user.email,
        actorRole: user.role,
        action: "AUTH_LOGOUT",
        entityType: "User",
        entityId: user.id,
        ipAddress: getClientIp(req),
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    return handleApiError(error, "POST /api/auth/logout");
  }
}
