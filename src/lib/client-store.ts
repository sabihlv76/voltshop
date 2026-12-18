"use client";

import { useSyncExternalStore } from "react";

/** A small product snapshot kept in the browser for cart, wishlist and compare. */
export type ProductLite = {
  id: number;
  slug: string;
  name: string;
  brand: string;
  category: string;
  price: number;
  compareAtPrice: number | null;
  image: string | null;
  stock: number;
  specs: { label: string; value: string }[];
};

export type CartItem = ProductLite & { qty: number };

type State = {
  cart: CartItem[];
  wishlist: ProductLite[];
  compare: ProductLite[];
  viewed: number; // products viewed, used to time the install prompt
};

const KEY = "volt-store-v1";
const EMPTY: State = { cart: [], wishlist: [], compare: [], viewed: 0 };
export const MAX_COMPARE = 3;

let state: State = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) state = { ...EMPTY, ...JSON.parse(raw) };
  } catch {
    state = EMPTY;
  }
  // Keep several open tabs in sync.
  window.addEventListener("storage", (e) => {
    if (e.key !== KEY || !e.newValue) return;
    state = { ...EMPTY, ...JSON.parse(e.newValue) };
    listeners.forEach((l) => l());
  });
}

function set(update: (s: State) => State) {
  load();
  state = update(state);
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* storage full or blocked: keep in memory */
  }
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  load();
  listeners.add(l);
  return () => listeners.delete(l);
}

export function useStore<T>(selector: (s: State) => T): T {
  return useSyncExternalStore(
    subscribe,
    () => {
      load();
      return selector(state);
    },
    () => selector(EMPTY),
  );
}

export const actions = {
  addToCart(p: ProductLite, qty = 1) {
    set((s) => {
      const existing = s.cart.find((i) => i.id === p.id);
      const max = Math.max(p.stock, 0);
      const cart = existing
        ? s.cart.map((i) => (i.id === p.id ? { ...i, ...p, qty: Math.min(i.qty + qty, max) } : i))
        : [...s.cart, { ...p, qty: Math.min(qty, max) }];
      return { ...s, cart: cart.filter((i) => i.qty > 0) };
    });
  },
  setQty(id: number, qty: number) {
    set((s) => ({
      ...s,
      cart: s.cart
        .map((i) => (i.id === id ? { ...i, qty: Math.max(0, Math.min(qty, i.stock)) } : i))
        .filter((i) => i.qty > 0),
    }));
  },
  removeFromCart(id: number) {
    set((s) => ({ ...s, cart: s.cart.filter((i) => i.id !== id) }));
  },
  clearCart() {
    set((s) => ({ ...s, cart: [] }));
  },
  toggleWishlist(p: ProductLite) {
    set((s) => ({
      ...s,
      wishlist: s.wishlist.some((i) => i.id === p.id)
        ? s.wishlist.filter((i) => i.id !== p.id)
        : [p, ...s.wishlist],
    }));
  },
  /** Returns false when the compare list is already full. */
  toggleCompare(p: ProductLite): boolean {
    let ok = true;
    set((s) => {
      if (s.compare.some((i) => i.id === p.id)) return { ...s, compare: s.compare.filter((i) => i.id !== p.id) };
      if (s.compare.length >= MAX_COMPARE) {
        ok = false;
        return s;
      }
      return { ...s, compare: [...s.compare, p] };
    });
    return ok;
  },
  clearCompare() {
    set((s) => ({ ...s, compare: [] }));
  },
  trackView() {
    set((s) => ({ ...s, viewed: s.viewed + 1 }));
  },
};

export const cartCount = (s: State) => s.cart.reduce((n, i) => n + i.qty, 0);
export const cartSubtotal = (s: State) => s.cart.reduce((n, i) => n + i.qty * i.price, 0);
