import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { handleApiError } from "@/lib/api-helpers";

const addressSchema = z.object({
  recipientName: z.string().trim().min(2).max(100),
  phone: z.string().trim().min(8).max(20),
  province: z.string().trim().min(1),
  district: z.string().trim().min(1),
  ward: z.string().trim().min(1),
  street: z.string().trim().min(2),
  isDefault: z.boolean().optional().default(false),
});

export async function GET() {
  try {
    const user = await requireAuth();
    const addresses = await prisma.address.findMany({
      where: { userId: user.id },
      orderBy: [{ isDefault: "desc" }],
    });
    return NextResponse.json({ addresses });
  } catch (error) {
    return handleApiError(error, "GET /api/account/addresses");
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireAuth();
    const body = await req.json();
    const data = addressSchema.parse(body);

    const existingCount = await prisma.address.count({ where: { userId: user.id } });
    const makeDefault = data.isDefault || existingCount === 0;

    const address = await prisma.$transaction(async (tx) => {
      if (makeDefault) {
        await tx.address.updateMany({
          where: { userId: user.id, isDefault: true },
          data: { isDefault: false },
        });
      }
      return tx.address.create({
        data: {
          ...data,
          isDefault: makeDefault,
          userId: user.id,
        },
      });
    });

    return NextResponse.json({ address }, { status: 201 });
  } catch (error) {
    return handleApiError(error, "POST /api/account/addresses");
  }
}
