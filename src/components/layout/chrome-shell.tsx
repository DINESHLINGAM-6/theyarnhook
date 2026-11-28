"use client";

import { usePathname } from "next/navigation";

export function ConceptChromeGuard({
  children,
  fallback = null,
}: {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}) {
  const pathname = usePathname();
  const isConceptTemplate = pathname?.startsWith("/concepts/");
  if (isConceptTemplate) return <>{fallback}</>;
  return <>{children}</>;
}
