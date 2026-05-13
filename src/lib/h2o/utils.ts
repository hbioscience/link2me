export const formatTHB = (n: number, decimals = 0): string =>
  new Intl.NumberFormat('th-TH', {
    style: 'currency',
    currency: 'THB',
    maximumFractionDigits: decimals,
    minimumFractionDigits: decimals,
  }).format(n);

export const formatTHBCompact = (n: number): string => {
  const abs = Math.abs(n);
  const sign = n < 0 ? '-' : '';
  if (abs >= 1_000_000) return `${sign}${(abs / 1_000_000).toFixed(2)}M฿`;
  if (abs >= 1_000) return `${sign}${(abs / 1_000).toFixed(0)}K฿`;
  return `${sign}${abs.toFixed(0)}฿`;
};

export const formatNumber = (n: number, decimals = 0): string =>
  new Intl.NumberFormat('th-TH', {
    maximumFractionDigits: decimals,
    minimumFractionDigits: decimals,
  }).format(n);

export const formatPercent = (n: number, decimals = 0): string =>
  `${(n * 100).toFixed(decimals)}%`;

export const formatThaiDate = (iso: string): string => {
  const d = new Date(iso);
  return d.toLocaleDateString('th-TH', {
    day: 'numeric',
    month: 'short',
    year: '2-digit',
  });
};

export const formatThaiDateShort = (iso: string): string => {
  const d = new Date(iso);
  return d.toLocaleDateString('th-TH', { day: 'numeric', month: 'short' });
};

export const cn = (...classes: Array<string | false | null | undefined>): string =>
  classes.filter(Boolean).join(' ');

export const clamp = (n: number, min: number, max: number): number =>
  Math.max(min, Math.min(max, n));
