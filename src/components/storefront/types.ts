export interface StoreCategory {
  id: string;
  slug: string;
  nameVi: string;
  nameEn: string;
  descriptionVi?: string | null;
  descriptionEn?: string | null;
  icon?: string | null;
  imageUrl?: string | null;
  sortOrder: number;
  _count?: {
    products: number;
  };
}

export interface StoreBrand {
  id: string;
  slug: string;
  name: string;
  logoUrl?: string | null;
  description?: string | null;
  _count?: {
    products: number;
  };
}

export interface StoreProduct {
  id: string;
  sku: string;
  slug: string;
  nameVi: string;
  nameEn: string;
  price: number;
  salePrice?: number | null;
  stock: number;
  images: string[];
  specs: Record<string, string>;
  descriptionVi: string;
  descriptionEn: string;
  isFeatured: boolean;
  isNew: boolean;
  isPromo: boolean;
  isActive: boolean;
  isDemo: boolean;
  brand?: StoreBrand;
  category?: StoreCategory;
  createdAt?: string | Date;
}

export interface StoreBanner {
  id: string;
  titleVi: string;
  titleEn: string;
  subtitleVi?: string | null;
  subtitleEn?: string | null;
  ctaTextVi?: string | null;
  ctaTextEn?: string | null;
  ctaLink: string;
  imageUrl: string;
  position: string;
  sortOrder: number;
}

export interface StoreBlogPost {
  id: string;
  slug: string;
  titleVi: string;
  titleEn: string;
  excerptVi: string;
  excerptEn: string;
  contentVi: string;
  contentEn: string;
  coverImage?: string | null;
  category: string;
  isPublished: boolean;
  isDemo: boolean;
  publishedAt?: string | Date | null;
  createdAt: string | Date;
}
