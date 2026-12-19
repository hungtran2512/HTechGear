import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { logAudit } from "@/lib/audit";
import { safeJsonParse, slugify } from "@/lib/format";
import { getClientIp, handleApiError, parsePagination } from "@/lib/api-helpers";

const createProductSchema = z.object({
  sku: z.string().trim().min(2).max(60),
  slug: z.string().trim().optional(),
  nameVi: z.string().trim().min(2).max(200),
  nameEn: z.string().trim().min(2).max(200),
  brandId: z.string().min(1),
  categoryId: z.string().min(1),
  price: z.number().int().min(0),
  salePrice: z.number().int().min(0).optional().nullable(),
  stock: z.number().int().min(0).default(0),
  images: z.array(z.string()).optional(),
  imagesJson: z.string().optional(),
  specs: z.record(z.string()).optional(),
  specsJson: z.string().optional(),
  descriptionVi: z.string().default(""),
  descriptionEn: z.string().default(""),
  isFeatured: z.boolean().optional().default(false),
  isNew: z.boolean().optional().default(false),
  isPromo: z.boolean().optional().default(false),
  isActive: z.boolean().optional().default(true),
  isDemo: z.boolean().optional().default(false),
});

export async function GET(req: NextRequest) {
  try {
    await requireAdmin();
    const sp = req.nextUrl.searchParams;
    const { page, limit, skip } = parsePagination(sp, 20, 100);

    const q = sp.get("q")?.trim();
    const categoryId = sp.get("categoryId")?.trim();
    const brandId = sp.get("brandId")?.trim();
    const demo = sp.get("demo");

    const where: Prisma.ProductWhereInput = {};
    if (categoryId) where.categoryId = categoryId;
    if (brandId) where.brandId = brandId;
    if (demo === "only" || demo === "true") where.isDemo = true;
    else if (demo === "exclude" || demo === "false") where.isDemo = false;

    if (q) {
      where.OR = [
        { nameVi: { contains: q } },
        { nameEn: { contains: q } },
        { sku: { contains: q } },
        { slug: { contains: q } },
      ];
    }

    const [items, total] = await Promise.all([
      prisma.product.findMany({
        where,
        include: { brand: true, category: true },
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
      prisma.product.count({ where }),
    ]);

    return NextResponse.json({
      products: items.map((p) => ({
        ...p,
        images: safeJsonParse<string[]>(p.imagesJson, []),
        specs: safeJsonParse<Record<string, string>>(p.specsJson, {}),
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    return handleApiError(error, "GET /api/admin/products");
  }
}

export async function POST(req: NextRequest) {
  try {
    const actor = await requireAdmin();
    const body = await req.json();
    const data = createProductSchema.parse(body);

    const slug = data.slug && data.slug.length > 0 ? slugify(data.slug) : slugify(data.nameEn || data.nameVi);
    const imagesJson = data.images ? JSON.stringify(data.images) : data.imagesJson || "[]";
    const specsJson = data.specs ? JSON.stringify(data.specs) : data.specsJson || "{}";

    const product = await prisma.product.create({
      data: {
        sku: data.sku.toUpperCase(),
        slug,
        nameVi: data.nameVi,
        nameEn: data.nameEn,
        brandId: data.brandId,
        categoryId: data.categoryId,
        price: data.price,
        salePrice: data.salePrice ?? null,
        stock: data.stock,
        imagesJson,
        specsJson,
        descriptionVi: data.descriptionVi,
        descriptionEn: data.descriptionEn,
        isFeatured: data.isFeatured,
        isNew: data.isNew,
        isPromo: data.isPromo,
        isActive: data.isActive,
        isDemo: data.isDemo,
      },
      include: { brand: true, category: true },
    });

    await logAudit({
      actorId: actor.id,
      actorEmail: actor.email,
      actorRole: actor.role,
      action: "ADMIN_PRODUCT_CREATED",
      entityType: "Product",
      entityId: product.id,
      details: { sku: product.sku, nameVi: product.nameVi, price: product.price },
      ipAddress: getClientIp(req),
    });

    return NextResponse.json(
      {
        product: {
          ...product,
          images: safeJsonParse<string[]>(product.imagesJson, []),
          specs: safeJsonParse<Record<string, string>>(product.specsJson, {}),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error, "POST /api/admin/products");
  }
}
