import { multiplyMoney, sumMoney } from "@/lib/format";
import type { CartLine, Money } from "@/types/commerce";

/** Pure cart rules — unit tested, used by the Zustand store. */

export const MAX_LINE_QUANTITY = 9;

export type NewCartLine = Omit<CartLine, "key" | "quantity">;

export function lineKey(line: Pick<CartLine, "productId" | "colorId" | "sizeId">): string {
  return `${line.productId}:${line.colorId}:${line.sizeId}`;
}

export function addLine(lines: CartLine[], item: NewCartLine, quantity = 1): CartLine[] {
  const key = lineKey(item);
  const existing = lines.find((line) => line.key === key);
  if (existing) {
    return lines.map((line) =>
      line.key === key
        ? { ...line, quantity: Math.min(MAX_LINE_QUANTITY, line.quantity + quantity) }
        : line,
    );
  }
  return [...lines, { ...item, key, quantity: Math.min(MAX_LINE_QUANTITY, quantity) }];
}

export function setLineQuantity(lines: CartLine[], key: string, quantity: number): CartLine[] {
  if (quantity <= 0) return lines.filter((line) => line.key !== key);
  return lines.map((line) =>
    line.key === key ? { ...line, quantity: Math.min(MAX_LINE_QUANTITY, quantity) } : line,
  );
}

export function cartCount(lines: CartLine[]): number {
  return lines.reduce((total, line) => total + line.quantity, 0);
}

export function cartSubtotal(lines: CartLine[]): Money {
  const currency = lines[0]?.unitPrice.currency ?? "USD";
  return sumMoney(
    lines.map((line) => multiplyMoney(line.unitPrice, line.quantity)),
    currency,
  );
}
