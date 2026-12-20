import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { Printer, RefreshCw, RotateCcw, SkipForward } from 'lucide-react';
import { CutGuide, ReceiptCard } from './ReceiptCard';
import {
  A4_HEIGHT_PX,
  A4_WIDTH_PX,
  DEFAULT_COUNT,
  DEFAULT_PADDING,
  DEFAULT_START_SERIAL,
  MAX_RECEIPTS,
  RECEIPTS_PER_PAGE,
  buildPages,
  clampCount,
  clampStartSerial,
  clearMemory,
  formatSerial,
  loadMemory,
  saveMemory,
  type PaddingFormat,
  type ReceiptMemory,
  type ReceiptSettings,
} from '../lib/receiptConfig';

type ZoomMode = 'fit' | '0.6' | '0.8' | '1';

interface ReceiptGeneratorViewProps {
  onPrintReceipts: () => void;
  onNotify: (msg: string, tone?: 'success' | 'info' | 'danger') => void;
}

export function ReceiptGeneratorView({
  onPrintReceipts,
  onNotify,
}: ReceiptGeneratorViewProps) {
  const initialMemory = useMemo(() => loadMemory(), []);

  const [memory, setMemory] = useState<ReceiptMemory | null>(initialMemory);
  const [draftStart, setDraftStart] = useState<string>(
    String(initialMemory ? initialMemory.lastEndSerial + 1 : DEFAULT_START_SERIAL)
  );
  const [draftCount, setDraftCount] = useState<string>(
    String(initialMemory ? initialMemory.lastCount : DEFAULT_COUNT)
  );
  const [draftPadding, setDraftPadding] = useState<PaddingFormat>(
    initialMemory ? initialMemory.lastPadding : DEFAULT_PADDING
  );

  const [applied, setApplied] = useState<ReceiptSettings>({
    startSerial: initialMemory ? initialMemory.lastEndSerial + 1 : DEFAULT_START_SERIAL,
    count: initialMemory ? initialMemory.lastCount : DEFAULT_COUNT,
    padding: initialMemory ? initialMemory.lastPadding : DEFAULT_PADDING,
  });

  const [zoomMode, setZoomMode] = useState<ZoomMode>('fit');
  const [fitScale, setFitScale] = useState<number>(0.8);
  const previewContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const updateFitScale = () => {
      const container = previewContainerRef.current;
      if (!container) return;
      const availableWidth = Math.max(260, container.clientWidth - 48);
      setFitScale(Math.min(1, availableWidth / A4_WIDTH_PX));
    };

    updateFitScale();
    const observer = new ResizeObserver(updateFitScale);
    if (previewContainerRef.current) {
      observer.observe(previewContainerRef.current);
    }
    window.addEventListener('resize', updateFitScale);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', updateFitScale);
    };
  }, []);

  const activeScale = zoomMode === 'fit' ? fitScale : Number(zoomMode);
  const scaledWidth = Math.round(A4_WIDTH_PX * activeScale);
  const scaledHeight = Math.round(A4_HEIGHT_PX * activeScale);

  const pages = useMemo(
    () => buildPages(applied.startSerial, applied.count),
    [applied.startSerial, applied.count]
  );

  const totalPages = pages.length;
  const endSerial = applied.startSerial + applied.count - 1;
  const remainder = applied.count % RECEIPTS_PER_PAGE;

  const parsedDraftCount = clampCount(Number(draftCount));
  const draftTotalPages = Math.ceil(parsedDraftCount / RECEIPTS_PER_PAGE);
  const draftRemainder = parsedDraftCount % RECEIPTS_PER_PAGE;

  const applyDraft = (
    nextStartRaw: string = draftStart,
    nextCountRaw: string = draftCount,
    nextPadding: PaddingFormat = draftPadding
  ): ReceiptSettings => {
    const nextSettings: ReceiptSettings = {
      startSerial: clampStartSerial(Number(nextStartRaw)),
      count: clampCount(Number(nextCountRaw)),
      padding: nextPadding,
    };
    setDraftStart(String(nextSettings.startSerial));
    setDraftCount(String(nextSettings.count));
    setDraftPadding(nextSettings.padding);
    setApplied(nextSettings);
    return nextSettings;
  };

  const handleGenerate = () => {
    const next = applyDraft();
    const nextEnd = next.startSerial + next.count - 1;
    onNotify(
      `Receipt preview updated: #${formatSerial(next.startSerial, next.padding)} – #${formatSerial(nextEnd, next.padding)}`,
      'success'
    );
  };

  const handleQuickAddReceipts = (addCount: number) => {
    const nextCount = clampCount(clampCount(Number(draftCount)) + addCount);
    const next = applyDraft(draftStart, String(nextCount), draftPadding);
    const addedPages = Math.round(addCount / RECEIPTS_PER_PAGE);
    onNotify(
      `Added ${addedPages} ${addedPages === 1 ? 'page' : 'pages'} (${next.count} receipts total).`,
      'info'
    );
  };

  const handlePrint = () => {
    const current = applyDraft();
    const currentEnd = current.startSerial + current.count - 1;
    const saved = saveMemory(currentEnd, current.count, current.padding);
    setMemory(saved);
    onNotify(`Saved last printed serial #${formatSerial(currentEnd, current.padding)}.`, 'success');
    onPrintReceipts();
  };

  const handleNextBatch = () => {
    const current = applyDraft();
    const currentEnd = current.startSerial + current.count - 1;
    const saved = saveMemory(currentEnd, current.count, current.padding);
    setMemory(saved);
    const nextStart = clampStartSerial(currentEnd + 1);
    setDraftStart(String(nextStart));
    setApplied({
      startSerial: nextStart,
      count: current.count,
      padding: current.padding,
    });
    onNotify(
      `Saved up to #${formatSerial(currentEnd, current.padding)}. Ready for #${formatSerial(nextStart, current.padding)}.`,
      'success'
    );
  };

  const handleResetMemory = () => {
    clearMemory();
    setMemory(null);
    setDraftStart(String(DEFAULT_START_SERIAL));
    setDraftCount(String(DEFAULT_COUNT));
    setDraftPadding(DEFAULT_PADDING);
    setApplied({
      startSerial: DEFAULT_START_SERIAL,
      count: DEFAULT_COUNT,
      padding: DEFAULT_PADDING,
    });
    onNotify('Receipt batch memory cleared. Reset to serial 061.', 'info');
  };

  return (
    <div className="print-workspace flex-1 flex flex-col xl:flex-row min-h-0">
      {/* Receipt Controls Panel */}
      <div className="no-print w-full xl:w-[290px] shrink-0 bg-white dark:bg-neutral-950 border-b xl:border-b-0 xl:border-r border-neutral-200 dark:border-neutral-800 p-5 flex flex-col gap-5">
        <div>
          <h2 className="text-base font-bold text-neutral-900 dark:text-white tracking-tight">
            Auto Receipt Generator
          </h2>
          <p className="mt-1 text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
            3 receipts per A4 portrait page with cutting lines and sequential numbering
          </p>
        </div>

        <hr className="border-neutral-200 dark:border-neutral-800" />

        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="rg-start" className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
              Starting Serial Number
            </label>
            <input
              id="rg-start"
              type="number"
              min={1}
              max={999999}
              step={1}
              value={draftStart}
              onChange={(e) => {
                setDraftStart(e.target.value);
                const parsed = Number(e.target.value);
                if (Number.isFinite(parsed) && parsed >= 1) {
                  setApplied((prev) => ({ ...prev, startSerial: clampStartSerial(parsed) }));
                }
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleGenerate();
              }}
              className="h-10 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-black px-3 text-sm font-medium text-neutral-900 dark:text-white tabular-nums focus:border-neutral-900 dark:focus:border-white focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-neutral-900 dark:focus-visible:outline-white"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="rg-count" className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
              Number of Receipts
            </label>
            <input
              id="rg-count"
              type="number"
              min={1}
              max={MAX_RECEIPTS}
              step={1}
              value={draftCount}
              onChange={(e) => {
                setDraftCount(e.target.value);
                const parsed = Number(e.target.value);
                if (Number.isFinite(parsed) && parsed >= 1) {
                  setApplied((prev) => ({ ...prev, count: clampCount(parsed) }));
                }
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleGenerate();
              }}
              className="h-10 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-black px-3 text-sm font-medium text-neutral-900 dark:text-white tabular-nums focus:border-neutral-900 dark:focus:border-white focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-neutral-900 dark:focus-visible:outline-white"
            />
            <p className="text-xs text-neutral-600 dark:text-neutral-400 tabular-nums">
              {draftTotalPages} A4 {draftTotalPages === 1 ? 'page' : 'pages'}
              {draftRemainder === 0
                ? ' · 3 receipts per page'
                : ` · last page has ${draftRemainder}`}
            </p>
            <div className="grid grid-cols-3 gap-1.5 pt-0.5">
              <button
                type="button"
                onClick={() => handleQuickAddReceipts(3)}
                className="h-9 rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-black px-1.5 text-[11px] font-semibold text-neutral-900 dark:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                +1 Page
              </button>
              <button
                type="button"
                onClick={() => handleQuickAddReceipts(15)}
                className="h-9 rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-black px-1.5 text-[11px] font-semibold text-neutral-900 dark:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                +5 Pages
              </button>
              <button
                type="button"
                onClick={() => handleQuickAddReceipts(30)}
                className="h-9 rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-black px-1.5 text-[11px] font-semibold text-neutral-900 dark:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                +10 Pages
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="rg-padding" className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
              Number Padding / Format
            </label>
            <select
              id="rg-padding"
              value={draftPadding}
              onChange={(e) => {
                const value = e.target.value as PaddingFormat;
                setDraftPadding(value);
                setApplied((prev) => ({ ...prev, padding: value }));
              }}
              className="h-10 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-black px-3 text-sm font-medium text-neutral-900 dark:text-white focus:border-neutral-900 dark:focus:border-white focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-neutral-900 dark:focus-visible:outline-white"
            >
              <option value="3">3 digits (061, 062, 063)</option>
              <option value="4">4 digits (0061, 0062, 0063)</option>
              <option value="2">2 digits (61, 62, 63)</option>
              <option value="0">No leading zeros (61, 62, 63)</option>
            </select>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={handleGenerate}
            className="h-10 w-full rounded-md bg-neutral-900 px-4 text-sm font-semibold text-white dark:bg-white dark:text-black hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            Generate / Update Preview
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="h-10 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-neutral-100 dark:bg-neutral-900 px-4 text-sm font-semibold text-neutral-900 dark:text-white hover:bg-neutral-200 dark:hover:bg-neutral-800 transition-colors flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            Print / Save as PDF
          </button>
        </div>

        <hr className="border-neutral-200 dark:border-neutral-800" />

        <div className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between gap-2 text-xs text-neutral-600 dark:text-neutral-400 tabular-nums">
            <span>
              {memory
                ? `Last: #${formatSerial(memory.lastEndSerial, memory.lastPadding)} · Next: #${formatSerial(memory.lastEndSerial + 1, memory.lastPadding)}`
                : 'Batch memory ready'}
            </span>
            {memory && (
              <button
                type="button"
                onClick={handleResetMemory}
                className="inline-flex items-center gap-1 text-neutral-700 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white underline underline-offset-2 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                Reset
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={handleNextBatch}
            className="h-10 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-black px-4 text-sm font-semibold text-neutral-900 dark:text-white hover:bg-neutral-100 dark:hover:bg-neutral-900 transition-colors flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
          >
            <SkipForward className="w-4 h-4" />
            Next Batch
          </button>
        </div>
      </div>

      {/* Preview Area */}
      <div className="print-workspace flex-1 min-w-0 flex flex-col bg-neutral-100 dark:bg-black">
        <div className="no-print sticky top-0 z-10 h-12 bg-white/95 dark:bg-neutral-950/95 border-b border-neutral-200 dark:border-neutral-800 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="text-xs sm:text-sm font-medium text-neutral-800 dark:text-neutral-200 tabular-nums truncate">
            Serial #{formatSerial(applied.startSerial, applied.padding)} – #
            {formatSerial(endSerial, applied.padding)}
            <span className="mx-2 text-neutral-400 dark:text-neutral-600" aria-hidden="true">·</span>
            {applied.count} {applied.count === 1 ? 'receipt' : 'receipts'}
            <span className="mx-2 text-neutral-400 dark:text-neutral-600" aria-hidden="true">·</span>
            {totalPages} A4 {totalPages === 1 ? 'page' : 'pages'}
            {remainder !== 0 && (
              <>
                <span className="mx-2 text-neutral-400 dark:text-neutral-600" aria-hidden="true">·</span>
                <span className="text-neutral-600 dark:text-neutral-400">Partial ({remainder}/3)</span>
              </>
            )}
          </div>
          <div className="flex items-center gap-0.5 p-1 bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-md shrink-0">
            {(
              [
                ['fit', 'Fit'],
                ['0.6', '60%'],
                ['0.8', '80%'],
                ['1', '100%'],
              ] as const
            ).map(([mode, label]) => (
              <button
                key={mode}
                type="button"
                onClick={() => setZoomMode(mode)}
                className={`px-2.5 py-1 text-xs font-semibold rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  zoomMode === mode ? 'bg-neutral-900 text-white dark:bg-white dark:text-black' : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div
          ref={previewContainerRef}
          className="print-workspace flex-1 overflow-auto px-4 sm:px-6 py-7 pb-16 bg-neutral-100 dark:bg-black"
        >
          <div className="preview-pages-stack flex flex-col items-center gap-7">
            {pages.map((serialNumbers, pageIndex) => {
              const firstOnPage = serialNumbers[0];
              const lastOnPage = serialNumbers[serialNumbers.length - 1];
              return (
                <div
                  key={`page-${pageIndex}-${firstOnPage}`}
                  className="print-page-wrap flex flex-col items-center gap-2"
                >
                  <div className="no-print text-xs font-medium text-neutral-600 dark:text-neutral-400 tabular-nums">
                    Page {pageIndex + 1} of {totalPages}
                    <span className="mx-1.5 text-neutral-400 dark:text-neutral-600" aria-hidden="true">·</span>
                    #{formatSerial(firstOnPage, applied.padding)}
                    {lastOnPage !== firstOnPage
                      ? ` – #${formatSerial(lastOnPage, applied.padding)}`
                      : ''}
                  </div>
                  <div
                    className="preview-page-outer"
                    style={{ width: `${scaledWidth}px`, height: `${scaledHeight}px` }}
                  >
                    <div
                      className="preview-page-scale"
                      style={{ transform: `scale(${activeScale})` }}
                    >
                      <div className="a4-page">
                        {serialNumbers.map((serial, idx) => (
                          <Fragment key={serial}>
                            {idx > 0 && <CutGuide />}
                            <ReceiptCard serialLabel={formatSerial(serial, applied.padding)} />
                          </Fragment>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
