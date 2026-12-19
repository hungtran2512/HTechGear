import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { handleApiError } from "@/lib/api-helpers";

export async function GET(req: NextRequest) {
  try {
    const position = req.nextUrl.searchParams.get("position")?.trim();

    const banners = await prisma.banner.findMany({
      where: {
        isActive: true,
        ...(position ? { position } : {}),
      },
      orderBy: [{ sortOrder: "asc" }],
    });

    return NextResponse.json({ banners });
  } catch (error) {
    return handleApiError(error, "GET /api/banners");
  }
}
