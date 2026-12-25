"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { PublicTrackedOrder } from "@/lib/orders/types";
import { normalizeIndianMobile, normalizeOrderId } from "@/lib/orders/validation";

export interface LocalOrderEntry {
  orderId: string;
  mobile: string;
  order: PublicTrackedOrder;
}

interface OrdersStore {
  recent: LocalOrderEntry[];
  saveOrder: (entry: LocalOrderEntry) => void;
  findLocal: (orderId: string, mobile: string) => PublicTrackedOrder | null;
}

export const useOrdersStore = create<OrdersStore>()(
  persist(
    (set, get) => ({
      recent: [],
      saveOrder: (entry) =>
        set((state) => {
          const normalizedId = normalizeOrderId(entry.orderId);
          const normalizedMobile = normalizeIndianMobile(entry.mobile);
          const filtered = state.recent.filter(
            (item) => normalizeOrderId(item.orderId) !== normalizedId,
          );
          return {
            recent: [
              { orderId: normalizedId, mobile: normalizedMobile, order: entry.order },
              ...filtered,
            ].slice(0, 15),
          };
        }),
      findLocal: (rawOrderId, rawMobile) => {
        const orderId = normalizeOrderId(rawOrderId);
        const mobile = normalizeIndianMobile(rawMobile);
        const hit = get().recent.find(
          (item) =>
            normalizeOrderId(item.orderId) === orderId &&
            normalizeIndianMobile(item.mobile) === mobile,
        );
        return hit ? hit.order : null;
      },
    }),
    {
      name: "theyarnhook-orders",
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (state) => ({ recent: state.recent }),
    },
  ),
);
