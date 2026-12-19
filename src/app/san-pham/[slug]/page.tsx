import React, { cache } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import { safeJsonParse, formatVND } from "@/lib/format";
import { ProductDetailView } from "@/components/storefront/ProductDetailView";
import { StoreProduct } from "@/components/storefront/types";

export const revalidate = 60;

const getProductBySlug = cache(async (slug: string) => {
  return prisma.product.findFirst({
    where: { OR: [{ slug }, { id: slug }], isActive: true },
    include: { brand: true, category: true },
  });
});

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    return { title: "Không tìm thấy sản phẩm" };
  }

  const effectivePrice = product.salePrice ?? product.price;
  return {
    title: `${product.nameVi} — ${product.brand.name}`,
    description: `${product.nameVi} chính hãng ${product.brand.name} giá ${formatVND(
      effectivePrice,
      "vi"
    )}. ${product.descriptionVi.slice(0, 140)}`,
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const relatedRaw = await prisma.product.findMany({
    where: {
      categoryId: product.categoryId,
      id: { not: product.id },
      isActive: true,
    },
    select: {
      id: true,
      sku: true,
      slug: true,
      nameVi: true,
      nameEn: true,
      price: true,
      salePrice: true,
      stock: true,
      imagesJson: true,
      isFeatured: true,
      isNew: true,
      isPromo: true,
      isActive: true,
      isDemo: true,
      createdAt: true,
      brand: { select: { id: true, slug: true, name: true } },
      category: {
        select: { id: true, slug: true, nameVi: true, nameEn: true, sortOrder: true },
      },
    },
    take: 4,
    orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
  });

  const mappedProduct: StoreProduct = {
    id: product.id,
    sku: product.sku,
    slug: product.slug,
    nameVi: product.nameVi,
    nameEn: product.nameEn,
    price: product.price,
    salePrice: product.salePrice,
    stock: product.stock,
    images: safeJsonParse<string[]>(product.imagesJson, []),
    specs: safeJsonParse<Record<string, string>>(product.specsJson, {}),
    descriptionVi: product.descriptionVi,
    descriptionEn: product.descriptionEn,
    isFeatured: product.isFeatured,
    isNew: product.isNew,
    isPromo: product.isPromo,
    isActive: product.isActive,
    isDemo: product.isDemo,
    brand: product.brand,
    category: product.category,
    createdAt: product.createdAt.toISOString(),
  };

  const mappedRelated: StoreProduct[] = relatedRaw.map((p) => ({
    id: p.id,
    sku: p.sku,
    slug: p.slug,
    nameVi: p.nameVi,
    nameEn: p.nameEn,
    price: p.price,
    salePrice: p.salePrice,
    stock: p.stock,
    images: safeJsonParse<string[]>(p.imagesJson, []).slice(0, 1),
    specs: {},
    descriptionVi: "",
    descriptionEn: "",
    isFeatured: p.isFeatured,
    isNew: p.isNew,
    isPromo: p.isPromo,
    isActive: p.isActive,
    isDemo: p.isDemo,
    brand: p.brand,
    category: p.category,
    createdAt: p.createdAt.toISOString(),
  }));

  return <ProductDetailView product={mappedProduct} related={mappedRelated} />;
}
