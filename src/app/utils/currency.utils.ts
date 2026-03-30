const formatterCache = new Map<string, Intl.NumberFormat>();

function getDefaultLocale(currency: string): string {
  const normalizedCurrency = (currency || '').toUpperCase();

  switch (normalizedCurrency) {
    case 'BRL':
      return 'pt-BR';
    case 'USD':
      return 'en-US';
    case 'GBP':
      return 'en-GB';
    case 'JPY':
      return 'ja-JP';
    case 'EUR':
      return 'pt-PT';
    default:
      return 'pt-PT';
  }
}

function getFormatter(locale: string | undefined, currency: string): Intl.NumberFormat {
  const resolvedLocale = locale || getDefaultLocale(currency);
  const normalizedCurrency = (currency || 'EUR').toUpperCase();
  const cacheKey = `${resolvedLocale}-${normalizedCurrency}`;
  const cached = formatterCache.get(cacheKey);

  if (cached) {
    return cached;
  }

  const formatter = new Intl.NumberFormat(resolvedLocale, {
    style: 'currency',
    currency: normalizedCurrency,
  });

  formatterCache.set(cacheKey, formatter);
  return formatter;
}

function getCurrencyFractionDigits(currency: string, locale?: string): number {
  return getFormatter(locale, currency).resolvedOptions().maximumFractionDigits ?? 2;
}

export function roundCurrency(value: number, currency: string): number {
  const amount = Number.isFinite(value) ? value : 0;
  const fractionDigits = getCurrencyFractionDigits(currency);
  const factor = 10 ** fractionDigits;

  return Math.round((amount + Number.EPSILON) * factor) / factor;
}

export function formatCurrency(value: number, currency: string, locale?: string): string {
  const amount = Number.isFinite(value) ? value : 0;
  return getFormatter(locale, currency).format(amount);
}

export function parseCurrencyInput(value: unknown): number {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : NaN;
  }

  if (typeof value !== 'string') {
    return NaN;
  }

  const sanitized = value.trim().replace(/\s+/g, '').replace(/[^\d,.-]/g, '');

  if (!sanitized) {
    return NaN;
  }

  const hasComma = sanitized.includes(',');
  const hasDot = sanitized.includes('.');

  let normalized = sanitized;

  if (hasComma && hasDot) {
    const lastComma = sanitized.lastIndexOf(',');
    const lastDot = sanitized.lastIndexOf('.');

    if (lastComma > lastDot) {
      normalized = sanitized.replace(/\./g, '').replace(',', '.');
    } else {
      normalized = sanitized.replace(/,/g, '');
    }
  } else if (hasComma) {
    normalized = sanitized.replace(',', '.');
  }

  return Number.parseFloat(normalized);
}