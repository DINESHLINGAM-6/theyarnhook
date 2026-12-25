"use client";

import { useEffect } from "react";
import { useCartStore } from "@/lib/store/cart";
import { useWishlistStore } from "@/lib/store/wishlist";
import { useOrdersStore } from "@/lib/store/orders";

export function Providers({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    void useCartStore.persist.rehydrate();
    void useWishlistStore.persist.rehydrate();
    void useOrdersStore.persist.rehydrate();

    // Auto-recover once if a stale browser tab requests an outdated Next.js chunk after rebuild
    const recoverChunk = (reason: unknown) => {
      const msg = reason instanceof Error ? reason.message : String(reason ?? "");
      if (!/ChunkLoadError|Loading chunk|CSS_CHUNK_LOAD_FAILED/i.test(msg)) return;
      const key = "tyh-chunk-reloaded";
      if (!sessionStorage.getItem(key)) {
        sessionStorage.setItem(key, "1");
        window.location.reload();
      }
    };

    const onError = (event: ErrorEvent) => recoverChunk(event.error ?? event.message);
    const onRejection = (event: PromiseRejectionEvent) => recoverChunk(event.reason);
    window.addEventListener("error", onError);
    window.addEventListener("unhandledrejection", onRejection);
    return () => {
      window.removeEventListener("error", onError);
      window.removeEventListener("unhandledrejection", onRejection);
    };
  }, []);

  return <>{children}</>;
}
