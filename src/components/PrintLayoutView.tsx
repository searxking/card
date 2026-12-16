import React, { useState } from 'react';
import { Download, Printer } from 'lucide-react';
import { CARD_DIMENSIONS, CardDesign, PrintSettings } from '../types/card';
import { CardCanvasRenderer } from './CardCanvasRenderer';

interface PrintLayoutViewProps {
  design: CardDesign;
  settings: PrintSettings;
  onUpdateSettings: (updater: (prev: PrintSettings) => PrintSettings) => void;
  onDownloadPrintPdf: () => Promise<void>;
}

export function PrintLayoutView({
  design,
  settings,
  onUpdateSettings,
  onDownloadPrintPdf,
}: PrintLayoutViewProps) {
  const [exporting, setExporting] = useState(false);
  const dims = CARD_DIMENSIONS[design.orientation];
  const paper =
    settings.paperSize === 'a4'
      ? { w: 210, h: 297, label: 'A4 (210 × 297 mm)' }
      : { w: 215.9, h: 279.4, label: 'US Letter (215.9 × 279.4 mm)' };

  const pairCount =
    settings.layoutMode === 'pair' ? 1 : settings.layoutMode === 'grid-4' ? 2 : 3;

  // Screen preview scale: ~2.6 px per mm fits A4 nicely inside desktop viewport
  const pxPerMm = 2.55;
  const cardScale = (dims.mmWidth * pxPerMm) / dims.width;

  const handleDownload = async () => {
    setExporting(true);
    try {
      await onDownloadPrintPdf();
    } finally {
      setExporting(false);
    }
  };

  const renderCropOverlay = () => {
    if (!settings.showCropMarks) return null;
    return (
      <>
        <span className="absolute -top-2.5 left-0 w-px h-2 bg-slate-500" />
        <span className="absolute top-0 -left-2.5 h-px w-2 bg-slate-500" />
        <span className="absolute -top-2.5 right-0 w-px h-2 bg-slate-500" />
        <span className="absolute top-0 -right-2.5 h-px w-2 bg-slate-500" />
        <span className="absolute -bottom-2.5 left-0 w-px h-2 bg-slate-500" />
        <span className="absolute bottom-0 -left-2.5 h-px w-2 bg-slate-500" />
        <span className="absolute -bottom-2.5 right-0 w-px h-2 bg-slate-500" />
        <span className="absolute bottom-0 -right-2.5 h-px w-2 bg-slate-500" />
      </>
    );
  };

  return (
    <div className="flex-1 flex flex-col lg:flex-row lg:h-[calc(100vh-61px)] overflow-hidden">
      {/* Left Print Controls */}
      <aside className="no-print w-full lg:w-[310px] shrink-0 bg-white border-b lg:border-b-0 lg:border-r border-slate-200 p-5 overflow-y-auto space-y-6">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">Print-Ready Imposition</h2>
          <p className="text-xs text-slate-500 mt-1">
            True-scale CR80 sheet layout with crop marks, fold lines, and bleed margins.
          </p>
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-semibold text-slate-700">Paper Size</label>
          <div className="grid grid-cols-2 gap-1.5">
            {(['a4', 'letter'] as const).map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => onUpdateSettings((s) => ({ ...s, paperSize: sz }))}
                className={`py-2 px-3 text-xs font-medium rounded-md border uppercase ${
                  settings.paperSize === sz
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {sz}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-semibold text-slate-700">Sheet Layout</label>
          <div className="space-y-1.5">
            {(
              [
                ['pair', 'Single Pair (1 Front + 1 Back)'],
                ['grid-4', '4-Card Sheet (2 Pairs)'],
                ['grid-8', '6-Card Sheet (3 Pairs)'],
              ] as const
            ).map(([mode, label]) => (
              <button
                key={mode}
                type="button"
                onClick={() => onUpdateSettings((s) => ({ ...s, layoutMode: mode }))}
                className={`w-full text-left px-3 py-2 text-xs font-medium rounded-md border ${
                  settings.layoutMode === mode
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2.5 pt-1">
          <label className="flex items-center justify-between text-xs text-slate-700 cursor-pointer">
            <span>Hairline Crop Marks</span>
            <input
              type="checkbox"
              checked={settings.showCropMarks}
              onChange={(e) =>
                onUpdateSettings((s) => ({ ...s, showCropMarks: e.target.checked }))
              }
              className="rounded border-slate-300 text-blue-700"
            />
          </label>
          <label className="flex items-center justify-between text-xs text-slate-700 cursor-pointer">
            <span>Bleed Area Margin (2mm)</span>
            <input
              type="checkbox"
              checked={settings.includeBleed}
              onChange={(e) =>
                onUpdateSettings((s) => ({ ...s, includeBleed: e.target.checked }))
              }
              className="rounded border-slate-300 text-blue-700"
            />
          </label>
          <label className="flex items-center justify-between text-xs text-slate-700 cursor-pointer">
            <span>Center Fold Line (when gap ≤ 4mm)</span>
            <input
              type="checkbox"
              checked={settings.showFoldLine}
              onChange={(e) =>
                onUpdateSettings((s) => ({ ...s, showFoldLine: e.target.checked }))
              }
              className="rounded border-slate-300 text-blue-700"
            />
          </label>

          <div className="pt-1">
            <div className="flex justify-between text-[11px] text-slate-600 mb-1">
              <span>Gap Between Front & Back</span>
              <span className="font-mono-tabular">{settings.cardGapMm} mm</span>
            </div>
            <input
              type="range"
              min={0}
              max={16}
              step={1}
              value={settings.cardGapMm}
              onChange={(e) =>
                onUpdateSettings((s) => ({ ...s, cardGapMm: Number(e.target.value) }))
              }
              className="w-full accent-blue-700"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-slate-200 space-y-2.5">
          <button
            type="button"
            disabled={exporting}
            onClick={handleDownload}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-semibold bg-slate-900 text-white rounded-lg hover:bg-slate-800 disabled:opacity-60 transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>{exporting ? 'Generating Print PDF...' : 'Download Print-Ready PDF'}</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-semibold bg-white text-slate-800 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
          >
            <Printer className="w-4 h-4" />
            <span>Print Directly (100% Scale)</span>
          </button>
          <p className="text-[11px] text-slate-500 leading-relaxed">
            Tip: In your print dialog, set Margins to None and Scale to 100% (Actual Size) for exact CR80 card dimensions.
          </p>
        </div>
      </aside>

      {/* Main Sheet Preview Canvas */}
      <div className="no-print flex-1 studio-dot-grid overflow-auto p-6 flex flex-col items-center justify-start">
        <div className="mb-3 text-xs text-slate-600 font-mono-tabular">
          {paper.label} · Card Trim: {dims.mmWidth.toFixed(2)} × {dims.mmHeight.toFixed(2)} mm
        </div>

        <div
          style={{
            width: paper.w * pxPerMm,
            minHeight: paper.h * pxPerMm,
            padding: `${16 * pxPerMm}px`,
          }}
          className="bg-white shadow-lg border border-slate-300 flex flex-col items-center"
        >
          <div className="w-full flex items-center justify-between border-b border-slate-200 pb-2 mb-6 text-[10px] text-slate-500">
            <span className="font-semibold text-slate-700">{design.name}</span>
            <span className="font-mono-tabular">CR80 100% Scale</span>
          </div>

          <div
            style={{ gap: `${(settings.cardGapMm + 6) * pxPerMm}px` }}
            className="flex flex-col items-center my-auto"
          >
            {Array.from({ length: pairCount }).map((_, idx) => (
              <div
                key={idx}
                style={{ gap: `${settings.cardGapMm * pxPerMm}px` }}
                className="relative flex items-center"
              >
                {/* Front */}
                <div className="relative">
                  <div className="text-[9px] font-mono-tabular text-slate-400 text-center mb-1">
                    FRONT
                  </div>
                  <div
                    style={{
                      width: dims.mmWidth * pxPerMm,
                      height: dims.mmHeight * pxPerMm,
                      padding: settings.includeBleed ? 4 : 0,
                    }}
                    className={`relative ${
                      settings.includeBleed ? 'bg-slate-200/70' : ''
                    }`}
                  >
                    <div
                      style={{
                        width: dims.width * cardScale,
                        height: dims.height * cardScale,
                      }}
                      className="relative"
                    >
                      <div
                        style={{
                          transform: `scale(${cardScale})`,
                          transformOrigin: 'top left',
                        }}
                      >
                        <CardCanvasRenderer design={design} side="front" />
                      </div>
                    </div>
                    {renderCropOverlay()}
                  </div>
                </div>

                {/* Fold indicator */}
                {settings.showFoldLine && settings.cardGapMm <= 4 && (
                  <div className="self-stretch border-l border-dashed border-slate-400 my-4" />
                )}

                {/* Back */}
                <div className="relative">
                  <div className="text-[9px] font-mono-tabular text-slate-400 text-center mb-1">
                    BACK
                  </div>
                  <div
                    style={{
                      width: dims.mmWidth * pxPerMm,
                      height: dims.mmHeight * pxPerMm,
                      padding: settings.includeBleed ? 4 : 0,
                    }}
                    className={`relative ${
                      settings.includeBleed ? 'bg-slate-200/70' : ''
                    }`}
                  >
                    <div
                      style={{
                        width: dims.width * cardScale,
                        height: dims.height * cardScale,
                      }}
                      className="relative"
                    >
                      <div
                        style={{
                          transform: `scale(${cardScale})`,
                          transformOrigin: 'top left',
                        }}
                      >
                        <CardCanvasRenderer design={design} side="back" />
                      </div>
                    </div>
                    {renderCropOverlay()}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* True-Scale Hidden Print-Only Sheet for Browser Printing */}
      <div className="hidden print-only-sheet bg-white p-[14mm]">
        <div className="flex flex-col items-center gap-[8mm]">
          {Array.from({ length: pairCount }).map((_, idx) => {
            const printScale = dims.mmWidth / (dims.width * 0.264583);
            return (
              <div
                key={idx}
                style={{ gap: `${settings.cardGapMm}mm` }}
                className="flex items-center justify-center"
              >
                <div
                  style={{
                    width: `${dims.mmWidth}mm`,
                    height: `${dims.mmHeight}mm`,
                  }}
                  className="relative border border-slate-300"
                >
                  <div
                    style={{
                      transform: `scale(${printScale})`,
                      transformOrigin: 'top left',
                    }}
                  >
                    <CardCanvasRenderer design={design} side="front" />
                  </div>
                </div>
                <div
                  style={{
                    width: `${dims.mmWidth}mm`,
                    height: `${dims.mmHeight}mm`,
                  }}
                  className="relative border border-slate-300"
                >
                  <div
                    style={{
                      transform: `scale(${printScale})`,
                      transformOrigin: 'top left',
                    }}
                  >
                    <CardCanvasRenderer design={design} side="back" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
