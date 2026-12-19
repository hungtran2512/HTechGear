import prisma from "./prisma";

export const BACKUP_SCHEMA_VERSION = "1.0.0";

const SECRET_SETTING_KEYS = ["smtp_password", "api_secret", "webhook_secret", "jwt_secret"];

export interface BackupPayload {
  version: string;
  exportedAt: string;
  app: "HTechGear";
  counts: {
    categories: number;
    brands: number;
    products: number;
    vouchers: number;
    banners: number;
    blogPosts: number;
    siteSettings: number;
  };
  data: {
    categories: Array<{
      id: string;
      slug: string;
      nameVi: string;
      nameEn: string;
      descriptionVi: string | null;
      descriptionEn: string | null;
      icon: string | null;
      imageUrl: string | null;
      sortOrder: number;
    }>;
    brands: Array<{
      id: string;
      slug: string;
      name: string;
      logoUrl: string | null;
      description: string | null;
    }>;
    products: Array<{
      id: string;
      sku: string;
      slug: string;
      nameVi: string;
      nameEn: string;
      brandId: string;
      categoryId: string;
      price: number;
      salePrice: number | null;
      stock: number;
      imagesJson: string;
      specsJson: string;
      descriptionVi: string;
      descriptionEn: string;
      isFeatured: boolean;
      isNew: boolean;
      isPromo: boolean;
      isActive: boolean;
      isDemo: boolean;
    }>;
    vouchers: Array<{
      id: string;
      code: string;
      type: string;
      value: number;
      minOrderValue: number;
      maxDiscount: number | null;
      usageLimit: number;
      usedCount: number;
      expiresAt: string | null;
      isActive: boolean;
      isDemo: boolean;
    }>;
    banners: Array<{
      id: string;
      titleVi: string;
      titleEn: string;
      subtitleVi: string | null;
      subtitleEn: string | null;
      ctaTextVi: string | null;
      ctaTextEn: string | null;
      ctaLink: string;
      imageUrl: string;
      position: string;
      sortOrder: number;
      isActive: boolean;
    }>;
    blogPosts: Array<{
      id: string;
      slug: string;
      titleVi: string;
      titleEn: string;
      excerptVi: string;
      excerptEn: string;
      contentVi: string;
      contentEn: string;
      coverImage: string | null;
      category: string;
      isPublished: boolean;
      isDemo: boolean;
      publishedAt: string | null;
    }>;
    siteSettings: Array<{
      key: string;
      valueJson: string;
    }>;
  };
}

export async function exportDatabaseBackup(): Promise<BackupPayload> {
  const [categories, brands, products, vouchers, banners, blogPosts, siteSettings] =
    await Promise.all([
      prisma.category.findMany({ orderBy: { sortOrder: "asc" } }),
      prisma.brand.findMany({ orderBy: { name: "asc" } }),
      prisma.product.findMany({ orderBy: { createdAt: "asc" } }),
      prisma.voucher.findMany({ orderBy: { code: "asc" } }),
      prisma.banner.findMany({ orderBy: { sortOrder: "asc" } }),
      prisma.blogPost.findMany({ orderBy: { createdAt: "asc" } }),
      prisma.siteSetting.findMany({ orderBy: { key: "asc" } }),
    ]);

  const safeSettings = siteSettings.filter(
    (s) => !SECRET_SETTING_KEYS.some((secret) => s.key.toLowerCase().includes(secret))
  );

  return {
    version: BACKUP_SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    app: "HTechGear",
    counts: {
      categories: categories.length,
      brands: brands.length,
      products: products.length,
      vouchers: vouchers.length,
      banners: banners.length,
      blogPosts: blogPosts.length,
      siteSettings: safeSettings.length,
    },
    data: {
      categories,
      brands,
      products: products.map((p) => ({
        id: p.id,
        sku: p.sku,
        slug: p.slug,
        nameVi: p.nameVi,
        nameEn: p.nameEn,
        brandId: p.brandId,
        categoryId: p.categoryId,
        price: p.price,
        salePrice: p.salePrice,
        stock: p.stock,
        imagesJson: p.imagesJson,
        specsJson: p.specsJson,
        descriptionVi: p.descriptionVi,
        descriptionEn: p.descriptionEn,
        isFeatured: p.isFeatured,
        isNew: p.isNew,
        isPromo: p.isPromo,
        isActive: p.isActive,
        isDemo: p.isDemo,
      })),
      vouchers: vouchers.map((v) => ({
        ...v,
        expiresAt: v.expiresAt ? v.expiresAt.toISOString() : null,
      })),
      banners,
      blogPosts: blogPosts.map((b) => ({
        id: b.id,
        slug: b.slug,
        titleVi: b.titleVi,
        titleEn: b.titleEn,
        excerptVi: b.excerptVi,
        excerptEn: b.excerptEn,
        contentVi: b.contentVi,
        contentEn: b.contentEn,
        coverImage: b.coverImage,
        category: b.category,
        isPublished: b.isPublished,
        isDemo: b.isDemo,
        publishedAt: b.publishedAt ? b.publishedAt.toISOString() : null,
      })),
      siteSettings: safeSettings.map((s) => ({
        key: s.key,
        valueJson: s.valueJson,
      })),
    },
  };
}

export async function restoreDatabaseBackup(payload: BackupPayload) {
  if (!payload || payload.app !== "HTechGear" || !payload.data) {
    throw new Error("Invalid backup file format");
  }

  const { categories = [], brands = [], products = [], vouchers = [], banners = [], blogPosts = [], siteSettings = [] } =
    payload.data;

  await prisma.$transaction(async (tx) => {
    for (const c of categories) {
      await tx.category.upsert({
        where: { slug: c.slug },
        update: {
          nameVi: c.nameVi,
          nameEn: c.nameEn,
          descriptionVi: c.descriptionVi,
          descriptionEn: c.descriptionEn,
          icon: c.icon,
          imageUrl: c.imageUrl,
          sortOrder: c.sortOrder,
        },
        create: c,
      });
    }

    for (const b of brands) {
      await tx.brand.upsert({
        where: { slug: b.slug },
        update: {
          name: b.name,
          logoUrl: b.logoUrl,
          description: b.description,
        },
        create: b,
      });
    }

    for (const p of products) {
      await tx.product.upsert({
        where: { sku: p.sku },
        update: {
          slug: p.slug,
          nameVi: p.nameVi,
          nameEn: p.nameEn,
          brandId: p.brandId,
          categoryId: p.categoryId,
          price: p.price,
          salePrice: p.salePrice,
          stock: p.stock,
          imagesJson: p.imagesJson,
          specsJson: p.specsJson,
          descriptionVi: p.descriptionVi,
          descriptionEn: p.descriptionEn,
          isFeatured: p.isFeatured,
          isNew: p.isNew,
          isPromo: p.isPromo,
          isActive: p.isActive,
          isDemo: p.isDemo,
        },
        create: p,
      });
    }

    for (const v of vouchers) {
      await tx.voucher.upsert({
        where: { code: v.code },
        update: {
          type: v.type,
          value: v.value,
          minOrderValue: v.minOrderValue,
          maxDiscount: v.maxDiscount,
          usageLimit: v.usageLimit,
          usedCount: v.usedCount,
          expiresAt: v.expiresAt ? new Date(v.expiresAt) : null,
          isActive: v.isActive,
          isDemo: v.isDemo,
        },
        create: {
          ...v,
          expiresAt: v.expiresAt ? new Date(v.expiresAt) : null,
        },
      });
    }

    for (const banner of banners) {
      await tx.banner.upsert({
        where: { id: banner.id },
        update: {
          titleVi: banner.titleVi,
          titleEn: banner.titleEn,
          subtitleVi: banner.subtitleVi,
          subtitleEn: banner.subtitleEn,
          ctaTextVi: banner.ctaTextVi,
          ctaTextEn: banner.ctaTextEn,
          ctaLink: banner.ctaLink,
          imageUrl: banner.imageUrl,
          position: banner.position,
          sortOrder: banner.sortOrder,
          isActive: banner.isActive,
        },
        create: banner,
      });
    }

    for (const post of blogPosts) {
      await tx.blogPost.upsert({
        where: { slug: post.slug },
        update: {
          titleVi: post.titleVi,
          titleEn: post.titleEn,
          excerptVi: post.excerptVi,
          excerptEn: post.excerptEn,
          contentVi: post.contentVi,
          contentEn: post.contentEn,
          coverImage: post.coverImage,
          category: post.category,
          isPublished: post.isPublished,
          isDemo: post.isDemo,
          publishedAt: post.publishedAt ? new Date(post.publishedAt) : null,
        },
        create: {
          ...post,
          publishedAt: post.publishedAt ? new Date(post.publishedAt) : null,
        },
      });
    }

    for (const setting of siteSettings) {
      if (SECRET_SETTING_KEYS.some((secret) => setting.key.toLowerCase().includes(secret))) {
        continue;
      }
      await tx.siteSetting.upsert({
        where: { key: setting.key },
        update: { valueJson: setting.valueJson },
        create: { key: setting.key, valueJson: setting.valueJson },
      });
    }
  });

  return {
    restored: {
      categories: categories.length,
      brands: brands.length,
      products: products.length,
      vouchers: vouchers.length,
      banners: banners.length,
      blogPosts: blogPosts.length,
      siteSettings: siteSettings.length,
    },
  };
}
