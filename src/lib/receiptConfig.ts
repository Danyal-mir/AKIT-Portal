export type PaddingFormat = '3' | '4' | '2' | '0';

export interface ReceiptSettings {
  startSerial: number;
  count: number;
  padding: PaddingFormat;
}

export interface ReceiptMemory {
  lastEndSerial: number;
  lastPadding: PaddingFormat;
  lastCount: number;
  updatedAt: string;
}

export const DEFAULT_START_SERIAL = 61;
export const DEFAULT_COUNT = 30;
export const DEFAULT_PADDING: PaddingFormat = '3';
export const RECEIPTS_PER_PAGE = 3;
export const MAX_RECEIPTS = 600;
export const STORAGE_KEY = 'akit_auto_receipt_memory_v1';

// Exact physical A4 pixel width/height at CSS 96dpi (210mm x 297mm)
export const A4_WIDTH_PX = 793.7;
export const A4_HEIGHT_PX = 1122.5;

export function formatSerial(num: number, padding: PaddingFormat): string {
  const safeNum = Math.max(0, Math.floor(num));
  const padLen = Number(padding);
  if (!Number.isFinite(padLen) || padLen <= 0) {
    return String(safeNum);
  }
  return String(safeNum).padStart(padLen, '0');
}

export function clampStartSerial(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_START_SERIAL;
  return Math.max(1, Math.min(999999, Math.floor(value)));
}

export function clampCount(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_COUNT;
  return Math.max(1, Math.min(MAX_RECEIPTS, Math.floor(value)));
}

export function buildPages(startSerial: number, count: number): number[][] {
  const safeStart = clampStartSerial(startSerial);
  const safeCount = clampCount(count);
  const pages: number[][] = [];
  for (let i = 0; i < safeCount; i += RECEIPTS_PER_PAGE) {
    const page: number[] = [];
    for (let j = 0; j < RECEIPTS_PER_PAGE && i + j < safeCount; j++) {
      page.push(safeStart + i + j);
    }
    pages.push(page);
  }
  return pages;
}

export function loadMemory(): ReceiptMemory | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ReceiptMemory>;
    if (typeof parsed.lastEndSerial !== 'number' || !Number.isFinite(parsed.lastEndSerial)) {
      return null;
    }
    const validPadding: PaddingFormat =
      parsed.lastPadding === '0' ||
      parsed.lastPadding === '2' ||
      parsed.lastPadding === '3' ||
      parsed.lastPadding === '4'
        ? parsed.lastPadding
        : DEFAULT_PADDING;
    return {
      lastEndSerial: clampStartSerial(parsed.lastEndSerial),
      lastPadding: validPadding,
      lastCount:
        typeof parsed.lastCount === 'number' && Number.isFinite(parsed.lastCount)
          ? clampCount(parsed.lastCount)
          : DEFAULT_COUNT,
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : '',
    };
  } catch {
    return null;
  }
}

export function saveMemory(endSerial: number, count: number, padding: PaddingFormat): ReceiptMemory {
  const memory: ReceiptMemory = {
    lastEndSerial: clampStartSerial(endSerial),
    lastCount: clampCount(count),
    lastPadding: padding,
    updatedAt: new Date().toISOString(),
  };
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(memory));
  } catch {
    // Ignore storage quota or private-mode errors
  }
  return memory;
}

export function clearMemory(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}
