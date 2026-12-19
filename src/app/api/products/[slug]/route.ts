import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { handleApiError } from "@/lib/api-helpers";
import { safeJsonParse } from "@/lib/format";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;

    const product = await prisma.product.findFirst({
      where: {
        OR: [{ slug }, { id: slug }],
        isActive: true,
      },
      include: {
        brand: true,
        category: true,
      },
    });

    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    const related = await prisma.product.findMany({
      where: {
        categoryId: product.categoryId,
        id: { not: product.id },
        isActive: true,
      },
      include: {
        brand: true,
        category: true,
      },
      take: 4,
      orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
    });

    return NextResponse.json({
      product: {
        ...product,
        images: safeJsonParse<string[]>(product.imagesJson, []),
        specs: safeJsonParse<Record<string, string>>(product.specsJson, {}),
      },
      related: related.map((p) => ({
        ...p,
        images: safeJsonParse<string[]>(p.imagesJson, []),
        specs: safeJsonParse<Record<string, string>>(p.specsJson, {}),
      })),
    });
  } catch (error) {
    return handleApiError(error, "GET /api/products/[slug]");
  }
}
