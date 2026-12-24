export type ProductCategory = 'tees' | 'caps' | 'hoodies';

export type CategoryFilter = 'all' | ProductCategory;

export interface BrandConfig {
  brandName: string;
  tagline: string;
  accentColor: string;
  bgColor: string;
  contactEmail: string;
  mainSiteUrl: string;
  socialHandle: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: ProductCategory;
  price: number;
  description: string;
  designCodeSnippet: string;
  colors: string[];
  sizes: string[];
  imageUrl: string;
  printProviderId: string;
}

export interface CartItem {
  product: Product;
  selectedColor: string;
  selectedSize: string;
  quantity: number;
}
