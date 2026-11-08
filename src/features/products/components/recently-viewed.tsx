"use client";

import { useLocale, useTranslations } from "next-intl";
import { useEffect, useState } from "react";

import type { Product } from "@/types/catalog";

import { fetchProductsByIds } from "../actions";
import { readRecentlyViewed } from "../lib/recently-viewed";
import { ProductCard } from "./product-card";
import { ProductPreviewDialog } from "./product-preview-dialog";

/**
 * Device-held list, resolved through the server after mount. `excludeIds` keeps out products
 * already on the page, so two quick-view dialogs can never answer for the same product.
 */
export function RecentlyViewed({ excludeIds }: { excludeIds: string[] }) {
  const t = useTranslations("ProductPage");
  const locale = useLocale();
  const [products, setProducts] = useState<Product[]>([]);
  const excludeKey = excludeIds.join(",");

  useEffect(() => {
    let cancelled = false;
    const skip = new Set(excludeKey.split(","));
    const ids = readRecentlyViewed()
      .filter((id) => !skip.has(id))
      .slice(0, 4);
    if (ids.length === 0) return;
    void fetchProductsByIds(locale, ids).then((result) => {
      if (!cancelled) setProducts(result);
    });
    return () => {
      cancelled = true;
    };
  }, [locale, excludeKey]);

  if (products.length === 0) return null;
  return (
    <section aria-labelledby="recent-title" className="nv-grid gap-y-8 pt-section">
      <h2 id="recent-title" className="col-span-full type-heading">
        {t("recentlyViewed")}
      </h2>
      <ul
        className="col-span-full grid grid-cols-2 gap-x-[var(--nv-gutter)] gap-y-10 lg:grid-cols-4"
        role="list"
      >
        {products.map((product) => (
          <li key={product.id}>
            <ProductCard product={product} />
          </li>
        ))}
      </ul>
      <ProductPreviewDialog products={products} />
    </section>
  );
}
