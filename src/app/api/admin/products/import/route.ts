import { NextRequest, NextResponse } from "next/server";
import * as XLSX from "xlsx";
import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { logAudit } from "@/lib/audit";
import { slugify } from "@/lib/format";
import { getClientIp, handleApiError } from "@/lib/api-helpers";

const SAMPLE_CSV = [
  "sku,nameVi,nameEn,brandSlug,categorySlug,price,salePrice,stock,descriptionVi,descriptionEn,images,isFeatured,isNew,isPromo",
  "HTG-KEY-901,Bàn phím cơ Keychron Q1 Pro,Keychron Q1 Pro Mechanical Keyboard,keychron,ban-phim-co,4590000,4190000,25,Bàn phím cơ nhôm CNC không dây cao cấp,Premium wireless CNC aluminum mechanical keyboard,https://images.unsplash.com/photo-1595225476474-87563907a212?w=800,true,true,true",
  "HTG-MOU-902,Chuột Gaming Logitech G Pro X Superlight 2,Logitech G Pro X Superlight 2 Mouse,logitech,chuot-gaming,3690000,,40,Chuột không dây siêu nhẹ 60g cảm biến HERO 2,Ultra-light 60g wireless gaming mouse with HERO 2 sensor,https://images.unsplash.com/photo-1527814050087-3793815479db?w=800,true,false,false",
].join("\n");

export async function GET() {
  try {
    await requireAdmin();
    return new NextResponse(SAMPLE_CSV, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="htechgear-products-template.csv"',
      },
    });
  } catch (error) {
    return handleApiError(error, "GET /api/admin/products/import");
  }
}

export async function POST(req: NextRequest) {
  try {
    const actor = await requireAdmin();
    const formData = await req.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { error: "Please upload a .csv or .xlsx file in form field 'file'" },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const workbook = XLSX.read(buffer, { type: "buffer" });
    const firstSheetName = workbook.SheetNames[0];
    if (!firstSheetName) {
      return NextResponse.json({ error: "Spreadsheet is empty" }, { status: 400 });
    }

    const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(
      workbook.Sheets[firstSheetName],
      { defval: "" }
    );

    if (rows.length === 0) {
      return NextResponse.json({ error: "No rows found in uploaded file" }, { status: 400 });
    }

    const [categories, brands] = await Promise.all([
      prisma.category.findMany(),
      prisma.brand.findMany(),
    ]);

    const categoryBySlug = new Map(categories.map((c) => [c.slug.toLowerCase(), c.id]));
    const brandBySlug = new Map(brands.map((b) => [b.slug.toLowerCase(), b.id]));
    const defaultCategoryId = categories[0]?.id;
    const defaultBrandId = brands[0]?.id;

    let created = 0;
    let updated = 0;
    const errors: Array<{ row: number; sku?: string; error: string }> = [];

    for (let i = 0; i < rows.length; i++) {
      const r = rows[i];
      const rowNum = i + 2;
      const sku = String(r.sku || r.SKU || "").trim().toUpperCase();
      const nameVi = String(r.nameVi || r.name_vi || r.name || "").trim();
      const nameEn = String(r.nameEn || r.name_en || nameVi).trim();
      const price = Number(r.price || 0);
      const rawSalePrice = r.salePrice ?? r.sale_price ?? "";
      const salePrice = rawSalePrice !== "" && Number(rawSalePrice) > 0 ? Number(rawSalePrice) : null;
      const stock = Math.max(0, Number(r.stock || 0));

      if (!sku || !nameVi || !Number.isFinite(price) || price <= 0) {
        errors.push({
          row: rowNum,
          sku,
          error: "Missing required sku, nameVi, or valid price",
        });
        continue;
      }

      const brandSlug = String(r.brandSlug || r.brand || "").trim().toLowerCase();
      const categorySlug = String(r.categorySlug || r.category || "").trim().toLowerCase();
      const brandId = brandBySlug.get(brandSlug) || defaultBrandId;
      const categoryId = categoryBySlug.get(categorySlug) || defaultCategoryId;

      if (!brandId || !categoryId) {
        errors.push({
          row: rowNum,
          sku,
          error: "No valid brand or category found in database",
        });
        continue;
      }

      const imagesStr = String(r.images || "").trim();
      const imagesArr = imagesStr
        ? imagesStr.split(/[|,]/).map((s) => s.trim()).filter(Boolean)
        : [];

      const toBool = (val: unknown) =>
        val === true || String(val).toLowerCase() === "true" || String(val) === "1";

      const slug = slugify(`${nameEn}-${sku}`);

      try {
        const existing = await prisma.product.findUnique({ where: { sku } });
        if (existing) {
          await prisma.product.update({
            where: { sku },
            data: {
              nameVi,
              nameEn,
              brandId,
              categoryId,
              price: Math.round(price),
              salePrice: salePrice ? Math.round(salePrice) : null,
              stock: Math.round(stock),
              descriptionVi: String(r.descriptionVi || existing.descriptionVi),
              descriptionEn: String(r.descriptionEn || existing.descriptionEn),
              ...(imagesArr.length > 0 ? { imagesJson: JSON.stringify(imagesArr) } : {}),
              isFeatured: toBool(r.isFeatured),
              isNew: toBool(r.isNew),
              isPromo: toBool(r.isPromo),
            },
          });
          updated++;
        } else {
          await prisma.product.create({
            data: {
              sku,
              slug,
              nameVi,
              nameEn,
              brandId,
              categoryId,
              price: Math.round(price),
              salePrice: salePrice ? Math.round(salePrice) : null,
              stock: Math.round(stock),
              imagesJson: JSON.stringify(imagesArr),
              specsJson: "{}",
              descriptionVi: String(r.descriptionVi || nameVi),
              descriptionEn: String(r.descriptionEn || nameEn),
              isFeatured: toBool(r.isFeatured),
              isNew: toBool(r.isNew),
              isPromo: toBool(r.isPromo),
              isActive: true,
              isDemo: false,
            },
          });
          created++;
        }
      } catch (err) {
        errors.push({
          row: rowNum,
          sku,
          error: err instanceof Error ? err.message : "Failed to import row",
        });
      }
    }

    await logAudit({
      actorId: actor.id,
      actorEmail: actor.email,
      actorRole: actor.role,
      action: "ADMIN_PRODUCTS_BULK_IMPORT",
      entityType: "Product",
      details: {
        fileName: file.name,
        totalRows: rows.length,
        created,
        updated,
        errorCount: errors.length,
      },
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({
      success: true,
      summary: {
        totalRows: rows.length,
        created,
        updated,
        failed: errors.length,
      },
      errors,
    });
  } catch (error) {
    return handleApiError(error, "POST /api/admin/products/import");
  }
}
