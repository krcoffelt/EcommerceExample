export type Category = "Tea Blends" | "Bath Rituals" | "Aroma" | "Bundles" | string;

export type StockStatus = "in-stock" | "low-stock" | "out-of-stock";

export type Product = {
  id: string;
  slug: string;
  name: string;
  shortDescription: string;
  description: string;
  category: Category;
  image: string;
  imageAlt: string;
  badges: string[];
  stockStatus: StockStatus;
  priceCents: number;
  compareAtCents?: number;
  rating: number;
  reviewCount: number;
  options: string[];
};

export type CartItem = {
  id: string;
  productId: string;
  productName: string;
  slug: string;
  option: string;
  quantity: number;
  priceCents: number;
  image: string;
  stockStatus: StockStatus;
};

export type PromoState = {
  code: string;
  discountCents: number;
  message: string;
  valid: boolean;
};

export type CheckoutForm = {
  email: string;
  fullName: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  shippingMethod: "standard" | "express";
  paymentMethod: "card" | "apple-pay" | "google-pay";
};
