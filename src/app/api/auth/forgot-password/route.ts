import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { sendPasswordResetEmail } from "@/lib/email";
import { logAudit } from "@/lib/audit";
import { getClientIp, handleApiError } from "@/lib/api-helpers";

const forgotSchema = z.object({
  email: z.string().trim().email("Invalid email").toLowerCase(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email } = forgotSchema.parse(body);

    const user = await prisma.user.findUnique({
      where: { email },
      select: { id: true, email: true, fullName: true, role: true },
    });

    let sandboxResetToken: string | undefined;

    if (user) {
      const resetToken = crypto.randomBytes(32).toString("hex");
      const resetExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

      await prisma.user.update({
        where: { id: user.id },
        data: { resetToken, resetExpires },
      });

      const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
      const resetUrl = `${baseUrl}/reset-password?token=${resetToken}`;
      const emailResult = await sendPasswordResetEmail({
        to: user.email,
        fullName: user.fullName,
        resetUrl,
      });

      if (emailResult.mode === "SANDBOX" && process.env.NODE_ENV !== "production") {
        sandboxResetToken = resetToken;
      }

      await logAudit({
        actorId: user.id,
        actorEmail: user.email,
        actorRole: user.role,
        action: "AUTH_FORGOT_PASSWORD",
        entityType: "User",
        entityId: user.id,
        details: { emailMode: emailResult.mode },
        ipAddress: getClientIp(req),
      });
    }

    return NextResponse.json({
      success: true,
      message:
        "If an account exists for this email, password reset instructions have been sent.",
      ...(sandboxResetToken ? { sandboxResetToken } : {}),
    });
  } catch (error) {
    return handleApiError(error, "POST /api/auth/forgot-password");
  }
}
