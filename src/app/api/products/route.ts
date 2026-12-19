import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import prisma from "@/lib/prisma";
import { handleApiError, parsePagination } from "@/lib/api-helpers";
import { safeJsonParse } from "@/lib/format";

export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams;
    const { page, limit, skip } = parsePagination(sp, 12, 60);

    const q = sp.get("q")?.trim() || sp.get("search")?.trim() || "";
    const category = sp.get("category")?.trim() || "";
    const brand = sp.get("brand")?.trim() || "";
    const minPrice = sp.get("minPrice") ? Number(sp.get("minPrice")) : undefined;
    const maxPrice = sp.get("maxPrice") ? Number(sp.get("maxPrice")) : undefined;
    const featured = sp.get("featured");
    const isNew = sp.get("new") ?? sp.get("isNew");
    const promo = sp.get("promo") ?? sp.get("isPromo");
    const demo = sp.get("demo"); // "only" | "exclude" | "all"
    const sort = sp.get("sort") || "featured";

    const where: Prisma.ProductWhereInput = {
      isActive: true,
    };

    if (q) {
      where.OR = [
        { nameVi: { contains: q } },
        { nameEn: { contains: q } },
        { sku: { contains: q } },
        { descriptionVi: { contains: q } },
        { descriptionEn: { contains: q } },
      ];
    }

    if (category) {
      where.category = { slug: category };
    }

    if (brand) {
      where.brand = { slug: brand };
    }

    if (minPrice !== undefined && Number.isFinite(minPrice)) {
      where.price = { ...(where.price as Prisma.IntFilter), gte: minPrice };
    }

    if (maxPrice !== undefined && Number.isFinite(maxPrice)) {
      where.price = { ...(where.price as Prisma.IntFilter), lte: maxPrice };
    }

    if (featured === "true" || featured === "1") where.isFeatured = true;
    if (isNew === "true" || isNew === "1") where.isNew = true;
    if (promo === "true" || promo === "1") where.isPromo = true;

    if (demo === "only" || demo === "true") {
      where.isDemo = true;
    } else if (demo === "exclude" || demo === "false") {
      where.isDemo = false;
    }

    let orderBy: Prisma.ProductOrderByWithRelationInput[] = [
      { isFeatured: "desc" },
      { createdAt: "desc" },
    ];

    switch (sort) {
      case "price_asc":
        orderBy = [{ price: "asc" }];
        break;
      case "price_desc":
        orderBy = [{ price: "desc" }];
        break;
      case "newest":
        orderBy = [{ createdAt: "desc" }];
        break;
      case "featured":
      default:
        orderBy = [{ isFeatured: "desc" }, { isNew: "desc" }, { createdAt: "desc" }];
        break;
    }

    const [items, total] = await Promise.all([
      prisma.product.findMany({
        where,
        include: {
          brand: true,
          category: true,
        },
        orderBy,
        skip,
        take: limit,
      }),
      prisma.product.count({ where }),
    ]);

    const products = items.map((p) => ({
      ...p,
      images: safeJsonParse<string[]>(p.imagesJson, []),
      specs: safeJsonParse<Record<string, string>>(p.specsJson, {}),
    }));

    return NextResponse.json({
      products,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    return handleApiError(error, "GET /api/products");
  }
}
