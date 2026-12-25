const SUFFIX = { k: 1e3, m: 1e6, b: 1e9 } as const;

const PLAIN = /^\d+$/;
/** Grouped digits, including Indian grouping: 40,000 or 1,00,000. "1,5" is refused. */
const GROUPED = /^\d{1,3}(,\d{2,3})*,\d{3}$/;
const SHORTHAND = /^(\d+(?:\.\d+)?)\s*([kmb])$/i;

/** Reads "40000", "40,000", "40 000" or "40k". Returns null for anything unclear. */
export function parseCount(text: string): number | null {
  const trimmed = text.trim();
  const shorthand = SHORTHAND.exec(trimmed);
  if (shorthand) {
    const multiplier = SUFFIX[shorthand[2].toLowerCase() as keyof typeof SUFFIX];
    // Rounding removes float noise such as 1.1 * 1000 = 1100.0000000000002.
    return Math.round(Number(shorthand[1]) * multiplier);
  }
  const compact = trimmed.replace(/(?<=\d) (?=\d{3}(\D|$))/g, "");
  if (PLAIN.test(compact)) return Number(compact);
  if (GROUPED.test(compact)) return Number(compact.replaceAll(",", ""));
  return null;
}

/** Reads "35" or "35%" as the share 0.35. Range is checked later by the schema. */
export function parsePercent(text: string): number | null {
  const match = /^(\d+(?:\.\d+)?)\s*%?$/.exec(text.trim());
  return match ? Number(match[1]) / 100 : null;
}

/** 0.07 * 100 is 7.000000000000001, so trim the noise before showing it. */
export function shareToPercent(share: number): string {
  return String(Number((share * 100).toFixed(4)));
}

const countFormat = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });

export function formatCount(value: number): string {
  return countFormat.format(value);
}

const wholeDollars = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});
const withCents = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

/** Cents only matter on small, uneven bills, and a tiny cost should not read as free. */
export function formatUsd(amount: number): string {
  if (amount > 0 && amount < 0.01) return "under $0.01";
  return amount < 100 && !Number.isInteger(amount) ? withCents.format(amount) : wholeDollars.format(amount);
}
