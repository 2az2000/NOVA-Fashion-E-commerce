"use client";

import { Button } from "@/components/ui/button";
import { usePreviewStore } from "@/features/products/store/preview-store";

/** Secondary hero CTA — keyboard equivalent of clicking the 3D garment. */
export function InspectButton({ slug, code }: { slug: string; code: string }) {
  const open = usePreviewStore((state) => state.open);
  return (
    <Button variant="outline" onClick={() => open(slug, "void")}>
      Inspect {code}
    </Button>
  );
}
