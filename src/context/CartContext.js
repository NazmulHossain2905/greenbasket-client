'use client';

// Shopping cart context (localStorage-backed). Cart items store the full
// product snapshot needed for display; prices are ALWAYS recalculated by the
// backend at checkout, so the stored prices are display-only.

import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';

const CartContext = createContext(null);
const STORAGE_KEY = 'gb_cart_v1';

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [hydrated, setHydrated] = useState(false);

  // load once
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setItems(JSON.parse(raw));
    } catch {
      // corrupted storage -> start empty
    }
    setHydrated(true);
  }, []);

  // persist on change
  useEffect(() => {
    if (hydrated) localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items, hydrated]);

  const addItem = useCallback((product, qty = 1) => {
    setItems((prev) => {
      const idx = prev.findIndex((i) => i.productId === String(product._id));
      if (idx >= 0) {
        const next = [...prev];
        const max = product.stock ?? 999;
        next[idx] = { ...next[idx], quantity: Math.min(next[idx].quantity + qty, max) };
        return next;
      }
      return [
        ...prev,
        {
          productId: String(product._id),
          name: product.name,
          image: product.image,
          unit: product.unit,
          storeId: String(product.store?._id || product.store),
          storeName: product.store?.name || '',
          price: product.discountPrice != null && product.discountPrice < product.price ? product.discountPrice : product.price,
          regularPrice: product.price,
          stock: product.stock,
          quantity: qty,
        },
      ];
    });
  }, []);

  const updateQuantity = useCallback((productId, qty) => {
    setItems((prev) =>
      prev.map((i) =>
        i.productId === productId ? { ...i, quantity: Math.max(1, Math.min(qty, i.stock || 999)) } : i
      )
    );
  }, []);

  const removeItem = useCallback((productId) => {
    setItems((prev) => prev.filter((i) => i.productId !== productId));
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const totals = useMemo(() => {
    const totalQty = items.reduce((s, i) => s + i.quantity, 0);
    const totalPrice = items.reduce((s, i) => s + i.price * i.quantity, 0);
    const totalItems = items.length;
    return { totalQty, totalPrice, totalItems };
  }, [items]);

  const value = { items, hydrated, addItem, updateQuantity, removeItem, clearCart, ...totals };
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
