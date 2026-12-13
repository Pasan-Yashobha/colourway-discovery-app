/** 1_400_000_000 -> "1.4B", 21_900_000 -> "21.9M", 540_000 -> "540K". */
export function formatCompact(value: number | undefined): string {
  if (value === undefined || !Number.isFinite(value)) return 'Unknown';
  const units: Array<[number, string]> = [
    [1_000_000_000, 'B'],
    [1_000_000, 'M'],
    [1_000, 'K'],
  ];
  for (const [size, suffix] of units) {
    if (value >= size) {
      const scaled = value / size;
      const text = scaled >= 100 ? Math.round(scaled).toString() : scaled.toFixed(1);
      return `${text.replace(/\.0$/, '')}${suffix}`;
    }
  }
  return String(Math.round(value));
}

export function formatNumber(value: number | undefined): string {
  if (value === undefined || !Number.isFinite(value)) return 'Unknown';
  return Math.round(value)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

/** Badge text for a tab: hidden at 0, capped at "99+" (Session 3). */
export function badgeFor(count: number): string | undefined {
  if (count <= 0) return undefined;
  return count > 99 ? '99+' : String(count);
}
