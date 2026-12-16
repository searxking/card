import React from 'react';
import { Check } from 'lucide-react';
import { TEMPLATE_PRESETS } from '../data/templates';
import { CARD_DIMENSIONS, CardDesign, TemplateId } from '../types/card';
import { CardCanvasRenderer } from './CardCanvasRenderer';

interface TemplatesGalleryProps {
  currentTemplateId: TemplateId;
  onSelectTemplate: (design: CardDesign) => void;
}

export function TemplatesGallery({
  currentTemplateId,
  onSelectTemplate,
}: TemplatesGalleryProps) {
  return (
    <div className="flex-1 overflow-y-auto bg-slate-50 px-6 py-8">
      <div className="max-w-[1200px] mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-5">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Card Templates
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Choose a CR80 standard template to customize photos, fields, colors, and front/back layouts.
            </p>
          </div>
          <div className="text-xs text-slate-500 font-mono-tabular">
            CR80 Standard · 85.60 × 53.98 mm
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {TEMPLATE_PRESETS.map((preset) => {
            const sample = preset.createDesign();
            const dims = CARD_DIMENSIONS[sample.orientation];
            const scale = sample.orientation === 'portrait' ? 0.56 : 0.54;
            const isCurrent = currentTemplateId === preset.id;

            return (
              <div
                key={preset.id}
                className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between transition-colors hover:border-slate-300"
              >
                <div>
                  <div className="h-[305px] bg-slate-100/80 rounded-lg border border-slate-200/80 flex items-center justify-center overflow-hidden">
                    <div
                      style={{
                        width: dims.width * scale,
                        height: dims.height * scale,
                      }}
                      className="relative flex items-center justify-center"
                    >
                      <div
                        style={{
                          transform: `scale(${scale})`,
                          transformOrigin: 'center center',
                        }}
                      >
                        <CardCanvasRenderer design={sample} side="front" />
                      </div>
                    </div>
                  </div>

                  <div className="mt-4">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-base font-semibold text-slate-900">
                        {preset.name}
                      </h2>
                      <span className="text-xs text-slate-500 capitalize">
                        {preset.orientation}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                      {preset.subtitle}
                    </p>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                  <span className="text-[11px] font-mono-tabular text-slate-500">
                    {dims.mmWidth.toFixed(1)} × {dims.mmHeight.toFixed(1)} mm
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelectTemplate(preset.createDesign())}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                      isCurrent
                        ? 'bg-slate-100 text-slate-900 hover:bg-slate-200'
                        : 'bg-slate-900 text-white hover:bg-slate-800'
                    }`}
                  >
                    {isCurrent && <Check className="w-3.5 h-3.5" />}
                    <span>{isCurrent ? 'Reset to Template' : 'Use Template'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
