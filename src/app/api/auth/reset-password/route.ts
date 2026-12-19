import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { hashPassword } from "@/lib/auth";
import { logAudit } from "@/lib/audit";
import { getClientIp, handleApiError } from "@/lib/api-helpers";

const resetSchema = z.object({
  token: z.string().trim().min(10, "Invalid reset token"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { token, password } = resetSchema.parse(body);

    const user = await prisma.user.findUnique({
      where: { resetToken: token },
      select: { id: true, email: true, role: true, resetExpires: true },
    });

    if (!user || !user.resetExpires || user.resetExpires.getTime() < Date.now()) {
      return NextResponse.json(
        { error: "Reset token is invalid or has expired" },
        { status: 400 }
      );
    }

    const passwordHash = await hashPassword(password);
    await prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash,
        resetToken: null,
        resetExpires: null,
      },
    });

    await logAudit({
      actorId: user.id,
      actorEmail: user.email,
      actorRole: user.role,
      action: "AUTH_RESET_PASSWORD",
      entityType: "User",
      entityId: user.id,
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({
      success: true,
      message: "Password has been reset successfully.",
    });
  } catch (error) {
    return handleApiError(error, "POST /api/auth/reset-password");
  }
}
