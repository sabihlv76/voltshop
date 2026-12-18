"use client";

import { useEffect } from "react";
import { actions } from "@/lib/client-store";

/** Empties the cart the first time this order's page is shown. */
export function ClearCart({ orderId }: { orderId: string }) {
  useEffect(() => {
    const key = `volt-cleared-${orderId}`;
    if (sessionStorage.getItem(key) || localStorage.getItem(key)) return;
    actions.clearCart();
    localStorage.setItem(key, "1");
  }, [orderId]);
  return null;
}
