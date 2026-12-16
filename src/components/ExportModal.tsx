import React, { useState } from 'react';
import { Download, FileImage, FileText, Printer, X } from 'lucide-react';
import { CARD_DIMENSIONS, CardDesign } from '../types/card';

interface ExportModalProps {
  open: boolean;
  onClose: () => void;
  design: CardDesign;
  onExportImage: (side: 'front' | 'back' | 'both', format: 'png' | 'jpg') => Promise<void>;
  onExportSinglePdf: (includeBleed: boolean) => Promise<void>;
  onExportPrintSheetPdf: () => Promise<void>;
  onOpenPrintLayout: () => void;
}

export function ExportModal({
  open,
  onClose,
  design,
  onExportImage,
  onExportSinglePdf,
  onExportPrintSheetPdf,
  onOpenPrintLayout,
}: ExportModalProps) {
  const [busyTask, setBusyTask] = useState<string | null>(null);
  const [includeBleed, setIncludeBleed] = useState(true);
  const dims = CARD_DIMENSIONS[design.orientation];

  if (!open) return null;

  const runTask = async (taskId: string, fn: () => Promise<void>) => {
    setBusyTask(taskId);
    try {
      await fn();
    } finally {
      setBusyTask(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white border border-slate-200 rounded-xl w-full max-w-lg shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Export Card</h2>
            <p className="text-xs text-slate-500 mt-0.5 font-mono-tabular">
              {design.name} · {dims.mmWidth.toFixed(2)} × {dims.mmHeight.toFixed(2)} mm (300+ DPI)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-md"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {/* Raster Image Exports */}
          <div className="space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-900">
              <FileImage className="w-4 h-4 text-slate-600" />
              <span>High-Resolution PNG & JPG</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                disabled={busyTask !== null}
                onClick={() => runTask('f-png', () => onExportImage('front', 'png'))}
                className="px-3 py-2 text-xs font-medium border border-slate-200 rounded-lg hover:bg-slate-50 text-slate-800 disabled:opacity-50"
              >
                {busyTask === 'f-png' ? 'Exporting...' : 'Front PNG'}
              </button>
              <button
                type="button"
                disabled={busyTask !== null}
                onClick={() => runTask('b-png', () => onExportImage('back', 'png'))}
                className="px-3 py-2 text-xs font-medium border border-slate-200 rounded-lg hover:bg-slate-50 text-slate-800 disabled:opacity-50"
              >
                {busyTask === 'b-png' ? 'Exporting...' : 'Back PNG'}
              </button>
              <button
                type="button"
                disabled={busyTask !== null}
                onClick={() => runTask('both-png', () => onExportImage('both', 'png'))}
                className="px-3 py-2 text-xs font-medium border border-slate-200 rounded-lg hover:bg-slate-50 text-slate-800 disabled:opacity-50"
              >
                {busyTask === 'both-png' ? 'Exporting...' : 'Both PNG'}
              </button>
              <button
                type="button"
                disabled={busyTask !== null}
                onClick={() => runTask('f-jpg', () => onExportImage('front', 'jpg'))}
                className="px-3 py-2 text-xs font-medium border border-slate-200 rounded-lg hover:bg-slate-50 text-slate-800 disabled:opacity-50"
              >
                {busyTask === 'f-jpg' ? 'Exporting...' : 'Front JPG'}
              </button>
              <button
                type="button"
                disabled={busyTask !== null}
                onClick={() => runTask('b-jpg', () => onExportImage('back', 'jpg'))}
                className="px-3 py-2 text-xs font-medium border border-slate-200 rounded-lg hover:bg-slate-50 text-slate-800 disabled:opacity-50"
              >
                {busyTask === 'b-jpg' ? 'Exporting...' : 'Back JPG'}
              </button>
              <button
                type="button"
                disabled={busyTask !== null}
                onClick={() => runTask('both-jpg', () => onExportImage('both', 'jpg'))}
                className="px-3 py-2 text-xs font-medium border border-slate-200 rounded-lg hover:bg-slate-50 text-slate-800 disabled:opacity-50"
              >
                {busyTask === 'both-jpg' ? 'Exporting...' : 'Both JPG'}
              </button>
            </div>
          </div>

          <hr className="border-slate-200" />

          {/* PDF & Print-Ready Exports */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-900">
                <FileText className="w-4 h-4 text-slate-600" />
                <span>Print-Ready PDF</span>
              </div>
              <label className="flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeBleed}
                  onChange={(e) => setIncludeBleed(e.target.checked)}
                  className="rounded border-slate-300 text-blue-700"
                />
                <span>Include 3mm Bleed & Crop Marks</span>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={busyTask !== null}
                onClick={() => runTask('card-pdf', () => onExportSinglePdf(includeBleed))}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold bg-slate-900 text-white rounded-lg hover:bg-slate-800 disabled:opacity-50"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{busyTask === 'card-pdf' ? 'Building PDF...' : 'CR80 Card PDF (2 Pages)'}</span>
              </button>
              <button
                type="button"
                disabled={busyTask !== null}
                onClick={() => runTask('sheet-pdf', onExportPrintSheetPdf)}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold bg-blue-700 text-white rounded-lg hover:bg-blue-800 disabled:opacity-50"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{busyTask === 'sheet-pdf' ? 'Building Sheet...' : 'A4 Print Sheet PDF'}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenPrintLayout();
              }}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Open Print Layout & Crop Marks Preview</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
