"use client";

import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useMemo,
  useState
} from "react";
import { promoCodes } from "@/data/products";
import { CartItem, Product } from "@/lib/types";

type CheckoutShipping = "standard" | "express";

type CartContextValue = {
  items: CartItem[];
  cartCount: number;
  promoCode: string;
  promoMessage: string;
  promoDiscountCents: number;
  shippingMethod: CheckoutShipping;
  subtotalCents: number;
  shippingCents: number;
  taxCents: number;
  totalCents: number;
  addToCart: (product: Product, option: string, quantity?: number) => void;
  updateQuantity: (id: string, quantity: number) => void;
  removeItem: (id: string) => void;
  applyPromo: (code: string) => void;
  setShippingMethod: (method: CheckoutShipping) => void;
  clearCart: () => void;
};

type PersistedState = {
  items: CartItem[];
  promoCode: string;
  shippingMethod: CheckoutShipping;
};

const CartContext = createContext<CartContextValue | undefined>(undefined);
const STORAGE_KEY = "evening-reset-cart-v1";

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [promoCode, setPromoCode] = useState("");
  const [promoMessage, setPromoMessage] = useState("");
  const [shippingMethod, setShippingMethod] = useState<CheckoutShipping>("standard");

  useEffect(() => {
    const persisted = localStorage.getItem(STORAGE_KEY);
    if (!persisted) return;

    try {
      const parsed = JSON.parse(persisted) as PersistedState;
      setItems(parsed.items ?? []);
      setPromoCode(parsed.promoCode ?? "");
      setShippingMethod(parsed.shippingMethod ?? "standard");
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  useEffect(() => {
    const payload: PersistedState = { items, promoCode, shippingMethod };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  }, [items, promoCode, shippingMethod]);

  const subtotalCents = useMemo(
    () => items.reduce((sum, item) => sum + item.priceCents * item.quantity, 0),
    [items]
  );

  const promoDiscountCents = useMemo(() => {
    if (!promoCode) return 0;
    const pct = promoCodes[promoCode.toUpperCase()];
    if (!pct) return 0;
    return Math.round(subtotalCents * pct);
  }, [promoCode, subtotalCents]);

  const shippingCents = useMemo(() => {
    if (items.length === 0) return 0;
    if (shippingMethod === "express") return 1499;
    if (subtotalCents - promoDiscountCents >= 7500) return 0;
    return 799;
  }, [items.length, promoDiscountCents, shippingMethod, subtotalCents]);

  const taxCents = useMemo(() => {
    const taxable = Math.max(subtotalCents - promoDiscountCents + shippingCents, 0);
    return Math.round(taxable * 0.0725);
  }, [promoDiscountCents, shippingCents, subtotalCents]);

  const totalCents = subtotalCents - promoDiscountCents + shippingCents + taxCents;

  const cartCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const addToCart = (product: Product, option: string, quantity = 1) => {
    if (product.stockStatus === "out-of-stock") return;
    const nextQuantity = Math.max(1, Math.min(quantity, 10));

    setItems((current) => {
      const existing = current.find(
        (item) => item.productId === product.id && item.option === option
      );

      if (existing) {
        return current.map((item) =>
          item.id === existing.id
            ? { ...item, quantity: Math.min(item.quantity + nextQuantity, 10) }
            : item
        );
      }

      return [
        ...current,
        {
          id: crypto.randomUUID(),
          productId: product.id,
          productName: product.name,
          slug: product.slug,
          option,
          quantity: nextQuantity,
          priceCents: product.priceCents,
          image: product.image,
          stockStatus: product.stockStatus
        }
      ];
    });
  };

  const updateQuantity = (id: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(id);
      return;
    }

    setItems((current) =>
      current.map((item) =>
        item.id === id ? { ...item, quantity: Math.min(quantity, 10) } : item
      )
    );
  };

  const removeItem = (id: string) => {
    setItems((current) => current.filter((item) => item.id !== id));
  };

  const applyPromo = (code: string) => {
    const normalized = code.trim().toUpperCase();

    if (!normalized) {
      setPromoCode("");
      setPromoMessage("");
      return;
    }

    if (!promoCodes[normalized]) {
      setPromoCode("");
      setPromoMessage("Promo code not found. Try RESET10.");
      return;
    }

    setPromoCode(normalized);
    setPromoMessage(`${normalized} applied.`);
  };

  const clearCart = () => {
    setItems([]);
    setPromoCode("");
    setPromoMessage("");
    setShippingMethod("standard");
  };

  const value: CartContextValue = {
    items,
    cartCount,
    promoCode,
    promoMessage,
    promoDiscountCents,
    shippingMethod,
    subtotalCents,
    shippingCents,
    taxCents,
    totalCents,
    addToCart,
    updateQuantity,
    removeItem,
    applyPromo,
    setShippingMethod,
    clearCart
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used inside CartProvider");
  }

  return context;
}
