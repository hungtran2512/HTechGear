import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { logAudit } from "@/lib/audit";
import { safeJsonParse, slugify } from "@/lib/format";
import { getClientIp, handleApiError } from "@/lib/api-helpers";

const updateProductSchema = z.object({
  sku: z.string().trim().min(2).max(60).optional(),
  slug: z.string().trim().min(2).optional(),
  nameVi: z.string().trim().min(2).max(200).optional(),
  nameEn: z.string().trim().min(2).max(200).optional(),
  brandId: z.string().min(1).optional(),
  categoryId: z.string().min(1).optional(),
  price: z.number().int().min(0).optional(),
  salePrice: z.number().int().min(0).optional().nullable(),
  stock: z.number().int().min(0).optional(),
  images: z.array(z.string()).optional(),
  imagesJson: z.string().optional(),
  specs: z.record(z.string()).optional(),
  specsJson: z.string().optional(),
  descriptionVi: z.string().optional(),
  descriptionEn: z.string().optional(),
  isFeatured: z.boolean().optional(),
  isNew: z.boolean().optional(),
  isPromo: z.boolean().optional(),
  isActive: z.boolean().optional(),
  isDemo: z.boolean().optional(),
});

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const product = await prisma.product.findUnique({
      where: { id },
      include: { brand: true, category: true },
    });
    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }
    return NextResponse.json({
      product: {
        ...product,
        images: safeJsonParse<string[]>(product.imagesJson, []),
        specs: safeJsonParse<Record<string, string>>(product.specsJson, {}),
      },
    });
  } catch (error) {
    return handleApiError(error, "GET /api/admin/products/[id]");
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const actor = await requireAdmin();
    const { id } = await context.params;
    const body = await req.json();
    const data = updateProductSchema.parse(body);

    const updateData: Record<string, unknown> = { ...data };
    delete updateData.images;
    delete updateData.specs;

    if (data.sku) updateData.sku = data.sku.toUpperCase();
    if (data.slug) updateData.slug = slugify(data.slug);
    if (data.images !== undefined) updateData.imagesJson = JSON.stringify(data.images);
    if (data.specs !== undefined) updateData.specsJson = JSON.stringify(data.specs);

    const product = await prisma.product.update({
      where: { id },
      data: updateData,
      include: { brand: true, category: true },
    });

    await logAudit({
      actorId: actor.id,
      actorEmail: actor.email,
      actorRole: actor.role,
      action: "ADMIN_PRODUCT_UPDATED",
      entityType: "Product",
      entityId: product.id,
      details: { sku: product.sku, updatedFields: Object.keys(data) },
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({
      product: {
        ...product,
        images: safeJsonParse<string[]>(product.imagesJson, []),
        specs: safeJsonParse<Record<string, string>>(product.specsJson, {}),
      },
    });
  } catch (error) {
    return handleApiError(error, "PATCH /api/admin/products/[id]");
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const actor = await requireAdmin();
    const { id } = await context.params;

    const deleted = await prisma.product.delete({
      where: { id },
      select: { id: true, sku: true, nameVi: true },
    });

    await logAudit({
      actorId: actor.id,
      actorEmail: actor.email,
      actorRole: actor.role,
      action: "ADMIN_PRODUCT_DELETED",
      entityType: "Product",
      entityId: deleted.id,
      details: { sku: deleted.sku, nameVi: deleted.nameVi },
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return handleApiError(error, "DELETE /api/admin/products/[id]");
  }
}
