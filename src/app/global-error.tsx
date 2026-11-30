"use client";

import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const isChunkError = /ChunkLoadError|Loading chunk|Failed to fetch dynamically imported module/i.test(
    error.message ?? "",
  );

  useEffect(() => {
    if (!isChunkError) return;
    const key = "tyh-global-chunk-reloaded";
    if (!sessionStorage.getItem(key)) {
      sessionStorage.setItem(key, "1");
      window.location.reload();
    }
  }, [isChunkError]);

  return (
    <html lang="en">
      <body style={{ backgroundColor: "#F7F1E8", color: "#1E1712", fontFamily: "system-ui, sans-serif", margin: 0 }}>
        <main
          style={{
            minHeight: "100vh",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: "2rem",
            textAlign: "center",
          }}
        >
          <p style={{ fontSize: "12px", fontWeight: 600, letterSpacing: "0.14em", textTransform: "uppercase", color: "#9A2538" }}>
            {isChunkError ? "Studio bundle updated" : "Something snapped"}
          </p>
          <h1 style={{ fontSize: "2rem", fontWeight: 500, margin: "0.75rem 0 0.5rem" }}>
            {isChunkError ? "Refreshing to the latest studio files." : "We dropped a stitch."}
          </h1>
          <p style={{ maxWidth: "28rem", fontSize: "14px", color: "#5C4E43", lineHeight: 1.6 }}>
            {isChunkError
              ? "A fresh build is ready. Click reload if the page doesn't refresh automatically."
              : "Click below to recover the page safely."}
          </p>
          <div style={{ display: "flex", gap: "0.75rem", marginTop: "1.5rem" }}>
            <button
              type="button"
              onClick={() => (isChunkError ? window.location.reload() : reset())}
              style={{
                borderRadius: "9999px",
                backgroundColor: "#1E1712",
                color: "#FAF3EB",
                border: "none",
                padding: "0.75rem 1.5rem",
                fontSize: "14px",
                fontWeight: 500,
                cursor: "pointer",
              }}
            >
              {isChunkError ? "Reload page" : "Try again"}
            </button>
          </div>
        </main>
      </body>
    </html>
  );
}
