'use client';

// Shopping cart context (localStorage-backed). Cart items store the full
// product snapshot needed for display; prices are ALWAYS recalculated by the
// backend at checkout, so the stored prices are display-only.
//
// localStorage is treated as an external store: React subscribes to changes
// (same-tab writes dispatch CART_EVENT, other tabs fire the `storage` event)
// and reads the raw value as its snapshot. The server snapshot is null, so
// SSR/hydration render an empty cart and React then swaps in the stored cart
// without an effect-driven state update or a hydration mismatch.

import { createContext, useContext, useMemo, useSyncExternalStore, useCallback } from 'react';

const CartContext = createContext(null);
const STORAGE_KEY = 'gb_cart_v1';
const CART_EVENT = 'gb-cart-changed';

function parseCart(raw) {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return []; // corrupted storage -> start empty
  }
}

function readCartItems() {
  try {
    return parseCart(localStorage.getItem(STORAGE_KEY));
  } catch {
    return [];
  }
}

function writeCartItems(next) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // storage unavailable (private mode / quota) -> cart simply won't persist
  }
  window.dispatchEvent(new Event(CART_EVENT));
}

function subscribeToCart(onChange) {
  window.addEventListener(CART_EVENT, onChange);
  window.addEventListener('storage', onChange);
  return () => {
    window.removeEventListener(CART_EVENT, onChange);
    window.removeEventListener('storage', onChange);
  };
}

function getCartSnapshot() {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function getServerCartSnapshot() {
  return null;
}

// "hydrated" is false for SSR + hydration and true right after mount.
const subscribeNoop = () => () => {};
const getHydratedClient = () => true;
const getHydratedServer = () => false;

export function CartProvider({ children }) {
  const cartRaw = useSyncExternalStore(subscribeToCart, getCartSnapshot, getServerCartSnapshot);
  const hydrated = useSyncExternalStore(subscribeNoop, getHydratedClient, getHydratedServer);
  const items = useMemo(() => parseCart(cartRaw), [cartRaw]);

  const addItem = useCallback((product, qty = 1) => {
    const prev = readCartItems();
    const idx = prev.findIndex((i) => i.productId === String(product._id));
    if (idx >= 0) {
      const next = [...prev];
      const max = product.stock ?? 999;
      next[idx] = { ...next[idx], quantity: Math.min(next[idx].quantity + qty, max) };
      writeCartItems(next);
      return;
    }
    writeCartItems([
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
    ]);
  }, []);

  const updateQuantity = useCallback((productId, qty) => {
    writeCartItems(
      readCartItems().map((i) =>
        i.productId === productId ? { ...i, quantity: Math.max(1, Math.min(qty, i.stock || 999)) } : i
      )
    );
  }, []);

  const removeItem = useCallback((productId) => {
    writeCartItems(readCartItems().filter((i) => i.productId !== productId));
  }, []);

  const clearCart = useCallback(() => writeCartItems([]), []);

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
