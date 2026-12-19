"use client";

import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { SizeGuide } from "@/types/catalog";

/** Size guide (FR-3): a real, scrollable data table inside a dialog. */
export function SizeGuideDialog({ guide, label }: { guide: SizeGuide; label?: string }) {
  const t = useTranslations("ProductPage");
  const tCategory = useTranslations("Categories");
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="link" size="inline">
          {label ?? t("sizeGuide")}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl" closeLabel={t("closeSizeGuide")}>
        <div className="flex flex-col gap-6 p-6 md:p-10">
          <div className="space-y-2 pe-10">
            <DialogTitle className="type-heading">
              {t("sizeGuideTitle", { category: tCategory(guide.category) })}
            </DialogTitle>
            <DialogDescription>{t("sizeGuideDescription")}</DialogDescription>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-start">
              <thead>
                <tr className="border-b border-border-strong">
                  <th scope="col" className="py-3 pe-4 text-start type-label text-muted-foreground">
                    {t("sizeColumn")}
                  </th>
                  {guide.columns.map((column) => (
                    <th
                      key={column}
                      scope="col"
                      className="py-3 pe-4 text-start type-label text-muted-foreground"
                    >
                      {column}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {guide.rows.map((row) => (
                  <tr key={row.size} className="border-b border-border">
                    <th scope="row" dir="ltr" className="py-3 pe-4 text-start type-label">
                      {row.size}
                    </th>
                    {row.values.map((value, i) => (
                      <td
                        key={guide.columns[i]}
                        dir="ltr"
                        className="py-3 pe-4 text-start type-label tabular-nums"
                      >
                        {value}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <ul className="space-y-1">
            {guide.notes.map((note) => (
              <li key={note} className="type-label text-muted-foreground">
                {note}
              </li>
            ))}
          </ul>
        </div>
      </DialogContent>
    </Dialog>
  );
}
