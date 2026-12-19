import React from "react";
import prisma from "@/lib/prisma";
import { safeJsonParse } from "@/lib/format";
import { HomeView } from "@/components/storefront/HomeView";
import {
  StoreBanner,
  StoreBlogPost,
  StoreCategory,
  StoreProduct,
} from "@/components/storefront/types";

export const dynamic = "force-dynamic";

const PRODUCT_CARD_SELECT = {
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
  brand: {
    select: { id: true, slug: true, name: true },
  },
  category: {
    select: {
      id: true,
      slug: true,
      nameVi: true,
      nameEn: true,
      sortOrder: true,
    },
  },
} as const;

type ProductCardRow = {
  id: string;
  sku: string;
  slug: string;
  nameVi: string;
  nameEn: string;
  price: number;
  salePrice: number | null;
  stock: number;
  imagesJson: string;
  isFeatured: boolean;
  isNew: boolean;
  isPromo: boolean;
  isActive: boolean;
  isDemo: boolean;
  createdAt: Date;
  brand: { id: string; slug: string; name: string };
  category: {
    id: string;
    slug: string;
    nameVi: string;
    nameEn: string;
    sortOrder: number;
  };
};

function mapProductCard(p: ProductCardRow): StoreProduct {
  return {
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
  };
}

export default async function HomePage() {
  const [banners, categories, featuredRaw, newRaw, promoRaw, blogRaw] =
    await Promise.all([
      prisma.banner.findMany({
        where: { isActive: true },
        orderBy: [{ sortOrder: "asc" }],
      }),
      prisma.category.findMany({
        orderBy: [{ sortOrder: "asc" }, { nameVi: "asc" }],
        select: {
          id: true,
          slug: true,
          nameVi: true,
          nameEn: true,
          icon: true,
          imageUrl: true,
          sortOrder: true,
          _count: {
            select: { products: { where: { isActive: true } } },
          },
        },
      }),
      prisma.product.findMany({
        where: { isActive: true, isFeatured: true },
        select: PRODUCT_CARD_SELECT,
        orderBy: [{ createdAt: "desc" }],
        take: 8,
      }),
      prisma.product.findMany({
        where: { isActive: true, isNew: true },
        select: PRODUCT_CARD_SELECT,
        orderBy: [{ createdAt: "desc" }],
        take: 4,
      }),
      prisma.product.findMany({
        where: { isActive: true, isPromo: true },
        select: PRODUCT_CARD_SELECT,
        orderBy: [{ createdAt: "desc" }],
        take: 4,
      }),
      prisma.blogPost.findMany({
        where: { isPublished: true },
        select: {
          id: true,
          slug: true,
          titleVi: true,
          titleEn: true,
          excerptVi: true,
          excerptEn: true,
          coverImage: true,
          category: true,
          isPublished: true,
          isDemo: true,
          publishedAt: true,
          createdAt: true,
        },
        orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
        take: 3,
      }),
    ]);

  const serializedBanners: StoreBanner[] = banners;
  const serializedCategories: StoreCategory[] = categories;
  const featuredProducts = featuredRaw.map(mapProductCard);
  const newProducts = newRaw.map(mapProductCard);
  const promoProducts = promoRaw.map(mapProductCard);
  const blogPosts: StoreBlogPost[] = blogRaw.map((post) => ({
    ...post,
    contentVi: "",
    contentEn: "",
    publishedAt: post.publishedAt ? post.publishedAt.toISOString() : null,
    createdAt: post.createdAt.toISOString(),
  }));

  return (
    <HomeView
      banners={serializedBanners}
      categories={serializedCategories}
      featuredProducts={featuredProducts}
      newProducts={newProducts}
      promoProducts={promoProducts}
      blogPosts={blogPosts}
    />
  );
}
