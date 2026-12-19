import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { requireAdmin, hashPassword } from "@/lib/auth";
import { logAudit } from "@/lib/audit";
import { getClientIp, handleApiError } from "@/lib/api-helpers";

const createUserSchema = z.object({
  email: z.string().trim().email().toLowerCase(),
  password: z.string().min(6),
  fullName: z.string().trim().min(2).max(100),
  phone: z.string().trim().max(25).optional().nullable(),
  role: z.enum(["ADMIN", "STAFF"]),
});

const patchUserSchema = z.object({
  id: z.string().min(1),
  fullName: z.string().trim().min(2).max(100).optional(),
  phone: z.string().trim().max(25).optional().nullable(),
  role: z.enum(["ADMIN", "STAFF", "CUSTOMER"]).optional(),
  password: z.string().min(6).optional(),
});

export async function GET() {
  try {
    await requireAdmin();
    const users = await prisma.user.findMany({
      where: { role: { in: ["ADMIN", "STAFF"] } },
      select: {
        id: true,
        email: true,
        fullName: true,
        phone: true,
        role: true,
        isDemo: true,
        createdAt: true,
      },
      orderBy: [{ role: "asc" }, { createdAt: "desc" }],
    });

    return NextResponse.json({ users });
  } catch (error) {
    return handleApiError(error, "GET /api/admin/users");
  }
}

export async function POST(req: NextRequest) {
  try {
    const actor = await requireAdmin();
    const body = await req.json();
    const data = createUserSchema.parse(body);

    const passwordHash = await hashPassword(data.password);
    const user = await prisma.user.create({
      data: {
        email: data.email,
        passwordHash,
        fullName: data.fullName,
        phone: data.phone || null,
        role: data.role,
        isDemo: false,
      },
      select: {
        id: true,
        email: true,
        fullName: true,
        phone: true,
        role: true,
        createdAt: true,
      },
    });

    await logAudit({
      actorId: actor.id,
      actorEmail: actor.email,
      actorRole: actor.role,
      action: "ADMIN_USER_CREATED",
      entityType: "User",
      entityId: user.id,
      details: { email: user.email, role: user.role },
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({ user }, { status: 201 });
  } catch (error) {
    return handleApiError(error, "POST /api/admin/users");
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const actor = await requireAdmin();
    const body = await req.json();
    const data = patchUserSchema.parse(body);

    const updateData: {
      fullName?: string;
      phone?: string | null;
      role?: string;
      passwordHash?: string;
    } = {};

    if (data.fullName !== undefined) updateData.fullName = data.fullName;
    if (data.phone !== undefined) updateData.phone = data.phone;
    if (data.role !== undefined) updateData.role = data.role;
    if (data.password) updateData.passwordHash = await hashPassword(data.password);

    const user = await prisma.user.update({
      where: { id: data.id },
      data: updateData,
      select: {
        id: true,
        email: true,
        fullName: true,
        phone: true,
        role: true,
      },
    });

    await logAudit({
      actorId: actor.id,
      actorEmail: actor.email,
      actorRole: actor.role,
      action: "ADMIN_USER_UPDATED",
      entityType: "User",
      entityId: user.id,
      details: { email: user.email, role: user.role },
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({ user });
  } catch (error) {
    return handleApiError(error, "PATCH /api/admin/users");
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const actor = await requireAdmin();
    const id = req.nextUrl.searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "User id is required" }, { status: 400 });
    }
    if (id === actor.id) {
      return NextResponse.json(
        { error: "You cannot delete your own account" },
        { status: 400 }
      );
    }

    const deleted = await prisma.user.delete({
      where: { id },
      select: { id: true, email: true, role: true },
    });

    await logAudit({
      actorId: actor.id,
      actorEmail: actor.email,
      actorRole: actor.role,
      action: "ADMIN_USER_DELETED",
      entityType: "User",
      entityId: deleted.id,
      details: { email: deleted.email, role: deleted.role },
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return handleApiError(error, "DELETE /api/admin/users");
  }
}
