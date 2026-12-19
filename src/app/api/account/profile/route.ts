import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { requireAuth, verifyPassword, hashPassword } from "@/lib/auth";
import { logAudit } from "@/lib/audit";
import { getClientIp, handleApiError } from "@/lib/api-helpers";

const updateProfileSchema = z.object({
  fullName: z.string().trim().min(2).max(100).optional(),
  phone: z.string().trim().max(25).optional().nullable(),
  currentPassword: z.string().optional(),
  newPassword: z.string().min(6).optional(),
});

export async function GET() {
  try {
    const session = await requireAuth();
    const user = await prisma.user.findUnique({
      where: { id: session.id },
      select: {
        id: true,
        email: true,
        fullName: true,
        phone: true,
        role: true,
        isDemo: true,
        createdAt: true,
        addresses: { orderBy: { isDefault: "desc" } },
      },
    });

    return NextResponse.json({ user });
  } catch (error) {
    return handleApiError(error, "GET /api/account/profile");
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await requireAuth();
    const body = await req.json();
    const data = updateProfileSchema.parse(body);

    const updateData: { fullName?: string; phone?: string | null; passwordHash?: string } = {};
    if (data.fullName !== undefined) updateData.fullName = data.fullName;
    if (data.phone !== undefined) updateData.phone = data.phone || null;

    if (data.newPassword) {
      if (!data.currentPassword) {
        return NextResponse.json(
          { error: "Current password is required to change password" },
          { status: 400 }
        );
      }
      const existing = await prisma.user.findUnique({ where: { id: session.id } });
      if (!existing) {
        return NextResponse.json({ error: "User not found" }, { status: 404 });
      }
      const ok = await verifyPassword(data.currentPassword, existing.passwordHash);
      if (!ok) {
        return NextResponse.json({ error: "Current password is incorrect" }, { status: 400 });
      }
      updateData.passwordHash = await hashPassword(data.newPassword);
    }

    const updated = await prisma.user.update({
      where: { id: session.id },
      data: updateData,
      select: {
        id: true,
        email: true,
        fullName: true,
        phone: true,
        role: true,
        isDemo: true,
      },
    });

    await logAudit({
      actorId: session.id,
      actorEmail: session.email,
      actorRole: session.role,
      action: "ACCOUNT_PROFILE_UPDATED",
      entityType: "User",
      entityId: session.id,
      details: { changedPassword: Boolean(data.newPassword) },
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({ user: updated });
  } catch (error) {
    return handleApiError(error, "PATCH /api/account/profile");
  }
}
