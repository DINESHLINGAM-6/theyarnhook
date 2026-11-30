"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function RouteError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const isChunkError = /ChunkLoadError|Loading chunk|Failed to fetch dynamically imported module/i.test(
    error.message,
  );

  useEffect(() => {
    if (!isChunkError) return;
    const key = "tyh-route-chunk-reloaded";
    if (!sessionStorage.getItem(key)) {
      sessionStorage.setItem(key, "1");
      window.location.reload();
    }
  }, [isChunkError]);

  return (
    <section className="container-x flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
      <p className="kicker text-crimson">{isChunkError ? "Studio bundle refreshed" : "Something snapped"}</p>
      <h1 className="display mt-3 max-w-lg text-4xl sm:text-5xl">
        {isChunkError ? "Reloading fresh yarn page." : "This thread dropped a stitch."}
      </h1>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-ink-soft">
        {isChunkError
          ? "A newer studio bundle is ready. Reload the page to fetch the updated assets."
          : "Try reloading this view or returning to the home page."}
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Button onClick={() => (isChunkError ? window.location.reload() : reset())}>
          {isChunkError ? "Reload page" : "Try again"}
        </Button>
        <Link
          href="/"
          className="inline-flex h-11 items-center justify-center rounded-full border border-line bg-paper px-6 text-sm font-medium text-ink transition-colors hover:border-ink/40"
        >
          Back home
        </Link>
      </div>
    </section>
  );
}
