"use client";

import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { usePreviewStore } from "@/features/products/store/preview-store";

/** Secondary hero CTA — keyboard/touch equivalent of clicking the 3D garment. */
export function InspectButton({
  slug,
  code,
  colorId,
}: {
  slug: string;
  code: string;
  colorId: string;
}) {
  const t = useTranslations("Hero");
  const open = usePreviewStore((state) => state.open);
  return (
    <Button variant="outline" onClick={() => open(slug, colorId)}>
      {t("inspect", { code })}
    </Button>
  );
}
