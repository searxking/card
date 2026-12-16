import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  Columns2,
  Eye,
  Grid,
  Minus,
  Plus,
  RotateCcw,
  Save,
  ZoomIn,
} from 'lucide-react';
import {
  CardCanvasRenderer,
  SelectedElement,
} from './components/CardCanvasRenderer';
import { EditorLeftPanel } from './components/EditorLeftPanel';
import { ExportModal } from './components/ExportModal';
import { PrintLayoutView } from './components/PrintLayoutView';
import { SavedProjectsView } from './components/SavedProjectsView';
import { TemplatesGallery } from './components/TemplatesGallery';
import {
  createEDrivingLicenseDesign,
  TEMPLATE_PRESETS,
} from './data/templates';
import {
  CARD_DIMENSIONS,
  CardDesign,
  PrintSettings,
} from './types/card';
import {
  exportCardAsImage,
  exportCombinedFrontBackImage,
  exportPrintSheetPdf,
  exportSingleCardPdf,
} from './utils/exportCard';
import {
  loadActiveDraft,
  loadSavedProjects,
  persistSavedProjects,
  readImageFileAsDataUrl,
  saveActiveDraft,
} from './utils/storage';

type WorkspaceRoute = 'designer' | 'templates' | 'print' | 'projects';
type PreviewMode = 'front' | 'back' | 'both';

export default function App() {
  const [route, setRoute] = useState<WorkspaceRoute>('designer');
  const [design, setDesign] = useState<CardDesign>(() => {
    const draft = loadActiveDraft();
    return draft ?? createEDrivingLicenseDesign();
  });
  const [savedProjects, setSavedProjects] = useState<CardDesign[]>(() =>
    loadSavedProjects()
  );

  const [previewMode, setPreviewMode] = useState<PreviewMode>('front');
  const [activeSide, setActiveSide] = useState<'front' | 'back'>('front');
  const [leftTab, setLeftTab] = useState<'fields' | 'photo' | 'style'>('fields');
  const [selectedElement, setSelectedElement] = useState<SelectedElement>(null);
  const [zoom, setZoom] = useState<number>(1);
  const [showGuides, setShowGuides] = useState<boolean>(false);
  const [exportOpen, setExportOpen] = useState<boolean>(false);
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const [printSettings, setPrintSettings] = useState<PrintSettings>({
    paperSize: 'a4',
    layoutMode: 'pair',
    includeBleed: true,
    showCropMarks: true,
    showFoldLine: true,
    mirrorBack: false,
    cardGapMm: 4,
  });

  const frontExportRef = useRef<HTMLDivElement | null>(null);
  const backExportRef = useRef<HTMLDivElement | null>(null);

  // Auto-save active draft
  useEffect(() => {
    saveActiveDraft(design);
  }, [design]);

  const notify = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((curr) => (curr === msg ? null : curr));
    }, 2600);
  };

  const handleSaveProject = () => {
    const updatedDesign: CardDesign = {
      ...design,
      updatedAt: Date.now(),
    };
    setDesign(updatedDesign);

    const exists = savedProjects.some((p) => p.id === updatedDesign.id);
    const nextList = exists
      ? savedProjects.map((p) => (p.id === updatedDesign.id ? updatedDesign : p))
      : [updatedDesign, ...savedProjects];

    const ok = persistSavedProjects(nextList);
    if (ok) {
      setSavedProjects(nextList);
      setSaveFeedback('Saved');
      setTimeout(() => setSaveFeedback(null), 2000);
      notify(`Saved "${updatedDesign.name}"`);
    } else {
      notify('Storage full: try using a smaller photo.');
    }
  };

  const handleUploadPhotoFile = async (file: File) => {
    try {
      const dataUrl = await readImageFileAsDataUrl(file, 1000);
      setDesign((prev) => ({
        ...prev,
        updatedAt: Date.now(),
        front: {
          ...prev.front,
          showPhoto: true,
          photo: {
            ...prev.front.photo,
            src: dataUrl,
            zoom: 1,
            panX: 0,
            panY: 0,
          },
        },
      }));
      setSelectedElement({ type: 'photo' });
      setLeftTab('photo');
      notify('Photo uploaded. Drag to move or resize on the card.');
    } catch {
      notify('Could not read image file.');
    }
  };

  const handleSideSwitch = (mode: PreviewMode) => {
    setPreviewMode(mode);
    if (mode === 'front') setActiveSide('front');
    if (mode === 'back') setActiveSide('back');
  };

  const handleFitZoom = () => {
    if (previewMode === 'both') {
      setZoom(design.orientation === 'landscape' ? 0.78 : 0.92);
    } else {
      setZoom(design.orientation === 'portrait' ? 1 : 1.05);
    }
  };

  const handleExportImage = async (
    side: 'front' | 'back' | 'both',
    format: 'png' | 'jpg'
  ) => {
    if (!frontExportRef.current || !backExportRef.current) return;
    if (side === 'front') {
      await exportCardAsImage(frontExportRef.current, format, `${design.name}-front`);
    } else if (side === 'back') {
      await exportCardAsImage(backExportRef.current, format, `${design.name}-back`);
    } else {
      await exportCombinedFrontBackImage(
        frontExportRef.current,
        backExportRef.current,
        design,
        format
      );
    }
    notify(`Exported ${side} as ${format.toUpperCase()}`);
  };

  const handleExportSinglePdf = async (includeBleed: boolean) => {
    if (!frontExportRef.current || !backExportRef.current) return;
    await exportSingleCardPdf(
      frontExportRef.current,
      backExportRef.current,
      design,
      includeBleed
    );
    notify('Exported 2-page CR80 Card PDF');
  };

  const handleExportPrintSheetPdf = async () => {
    if (!frontExportRef.current || !backExportRef.current) return;
    await exportPrintSheetPdf(
      frontExportRef.current,
      backExportRef.current,
      design,
      printSettings
    );
    notify('Exported print-ready PDF sheet');
  };

  const dims = CARD_DIMENSIONS[design.orientation];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Top Bar Contract: Brand — Nav Links — Primary Action */}
      <header className="no-print h-[61px] bg-white border-b border-slate-200 px-6 flex items-center justify-between gap-8 shrink-0">
        {/* Zone 1: Single-element wordmark */}
        <button
          type="button"
          onClick={() => setRoute('designer')}
          className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
        >
          CardForge
        </button>

        {/* Zone 2: 4 clean single-line text nav links */}
        <nav className="flex items-center gap-6 overflow-x-auto">
          {(
            [
              ['designer', 'Designer'],
              ['templates', 'Templates'],
              ['print', 'Print Layout'],
              ['projects', 'Projects'],
            ] as const
          ).map(([id, label]) => {
            const active = route === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setRoute(id)}
                className={`relative py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'text-slate-900'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <span>{label}</span>
                {active && (
                  <span className="absolute inset-x-0 -bottom-[11px] h-0.5 bg-slate-900" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 Primary Action */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={() => setExportOpen(true)}
            className="px-4 py-2 text-xs font-semibold bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            Export Card
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      {route === 'designer' && (
        <div className="no-print flex-1 flex flex-col lg:flex-row overflow-hidden">
          <EditorLeftPanel
            design={design}
            activeSide={activeSide}
            activeTab={leftTab}
            onTabChange={setLeftTab}
            onUpdateDesign={setDesign}
            onUploadPhotoFile={handleUploadPhotoFile}
            selectedCustomTextId={
              selectedElement?.type === 'customText' ? selectedElement.id : null
            }
            onSelectCustomText={(id) =>
              setSelectedElement(id ? { type: 'customText', id } : null)
            }
          />

          {/* Center Studio Canvas */}
          <main className="flex-1 flex flex-col min-w-0 lg:h-[calc(100vh-61px)]">
            {/* Workspace Toolbar */}
            <div className="bg-white border-b border-slate-200 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 shrink-0">
              {/* Project Name & Save */}
              <div className="flex items-center gap-2 min-w-0">
                <input
                  type="text"
                  aria-label="Project Name"
                  value={design.name}
                  onChange={(e) =>
                    setDesign((p) => ({
                      ...p,
                      updatedAt: Date.now(),
                      name: e.target.value,
                    }))
                  }
                  className="px-2.5 py-1.5 text-xs font-semibold text-slate-900 bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:border-blue-600 w-44 sm:w-52 truncate"
                />
                <button
                  type="button"
                  onClick={handleSaveProject}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white border border-slate-200 text-slate-700 rounded-md hover:bg-slate-50 whitespace-nowrap shrink-0"
                >
                  {saveFeedback ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span className="text-emerald-700">Saved</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-3.5 h-3.5" />
                      <span>Save</span>
                    </>
                  )}
                </button>
              </div>

              {/* Front / Back / Side-by-Side Toggle */}
              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                {(
                  [
                    ['front', 'Front'],
                    ['back', 'Back'],
                    ['both', 'Front & Back'],
                  ] as const
                ).map(([mode, label]) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => handleSideSwitch(mode)}
                    className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                      previewMode === mode
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {/* Guides, Quick Template Switch, & Zoom */}
              <div className="flex items-center gap-2">
                <select
                  aria-label="Quick Switch Template"
                  value={design.templateId}
                  onChange={(e) => {
                    const preset = TEMPLATE_PRESETS.find(
                      (t) => t.id === e.target.value
                    );
                    if (preset) {
                      setDesign(preset.createDesign());
                      setSelectedElement(null);
                      notify(`Loaded ${preset.name}`);
                    }
                  }}
                  className="hidden xl:block px-2.5 py-1.5 text-xs border border-slate-200 rounded-md bg-white text-slate-700"
                >
                  {TEMPLATE_PRESETS.map((t) => (
                    <option key={t.id} value={t.id}>
                      Template: {t.name}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={() => setShowGuides((v) => !v)}
                  title="Toggle safe-zone & center alignment guides"
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md border whitespace-nowrap ${
                    showGuides
                      ? 'bg-blue-50 border-blue-600 text-blue-800'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Grid className="w-3.5 h-3.5" />
                  <span>Guides</span>
                </button>

                <div className="flex items-center border border-slate-200 rounded-md bg-white">
                  <button
                    type="button"
                    aria-label="Zoom out"
                    onClick={() => setZoom((z) => Math.max(0.5, +(z - 0.1).toFixed(2)))}
                    className="p-1.5 text-slate-600 hover:bg-slate-50"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleFitZoom}
                    title="Fit to view"
                    className="px-2 py-1 text-xs font-mono-tabular text-slate-700 hover:bg-slate-50 min-w-[48px] text-center"
                  >
                    {Math.round(zoom * 100)}%
                  </button>
                  <button
                    type="button"
                    aria-label="Zoom in"
                    onClick={() => setZoom((z) => Math.min(1.6, +(z + 0.1).toFixed(2)))}
                    className="p-1.5 text-slate-600 hover:bg-slate-50"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Live Artboard Viewport */}
            <div className="flex-1 studio-dot-grid overflow-auto p-6 sm:p-10 flex flex-col items-center justify-center relative">
              <div className="flex flex-wrap items-center justify-center gap-8 my-auto">
                {(previewMode === 'front' || previewMode === 'both') && (
                  <div className="flex flex-col items-center">
                    {previewMode === 'both' && (
                      <button
                        type="button"
                        onClick={() => setActiveSide('front')}
                        className={`mb-2.5 text-xs font-semibold tracking-wide transition-colors ${
                          activeSide === 'front' ? 'text-blue-700' : 'text-slate-500'
                        }`}
                      >
                        Front Side {activeSide === 'front' ? '(Editing)' : ''}
                      </button>
                    )}
                    <div
                      onClick={() => setActiveSide('front')}
                      style={{
                        width: dims.width * zoom,
                        height: dims.height * zoom,
                      }}
                      className={`relative flex items-center justify-center transition-transform duration-150 ${
                        previewMode === 'both' && activeSide === 'front'
                          ? 'ring-2 ring-blue-600 ring-offset-4 ring-offset-[#eef2f6] rounded-2xl'
                          : ''
                      }`}
                    >
                      <div
                        style={{
                          transform: `scale(${zoom})`,
                          transformOrigin: 'center center',
                        }}
                      >
                        <CardCanvasRenderer
                          design={design}
                          side="front"
                          interactive
                          showGuides={showGuides}
                          selectedElement={activeSide === 'front' ? selectedElement : null}
                          onSelectElement={(el) => {
                            setActiveSide('front');
                            setSelectedElement(el);
                          }}
                          onFocusSection={setLeftTab}
                          onUpdateDesign={setDesign}
                          onUploadPhotoFile={handleUploadPhotoFile}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {(previewMode === 'back' || previewMode === 'both') && (
                  <div className="flex flex-col items-center">
                    {previewMode === 'both' && (
                      <button
                        type="button"
                        onClick={() => setActiveSide('back')}
                        className={`mb-2.5 text-xs font-semibold tracking-wide transition-colors ${
                          activeSide === 'back' ? 'text-blue-700' : 'text-slate-500'
                        }`}
                      >
                        Back Side {activeSide === 'back' ? '(Editing)' : ''}
                      </button>
                    )}
                    <div
                      onClick={() => setActiveSide('back')}
                      style={{
                        width: dims.width * zoom,
                        height: dims.height * zoom,
                      }}
                      className={`relative flex items-center justify-center transition-transform duration-150 ${
                        previewMode === 'both' && activeSide === 'back'
                          ? 'ring-2 ring-blue-600 ring-offset-4 ring-offset-[#eef2f6] rounded-2xl'
                          : ''
                      }`}
                    >
                      <div
                        style={{
                          transform: `scale(${zoom})`,
                          transformOrigin: 'center center',
                        }}
                      >
                        <CardCanvasRenderer
                          design={design}
                          side="back"
                          interactive
                          showGuides={showGuides}
                          selectedElement={activeSide === 'back' ? selectedElement : null}
                          onSelectElement={(el) => {
                            setActiveSide('back');
                            setSelectedElement(el);
                          }}
                          onFocusSection={setLeftTab}
                          onUpdateDesign={setDesign}
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Clean bottom spec bar */}
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3 text-[11px] text-slate-500">
                <span className="font-mono-tabular">
                  CR80 · {dims.mmWidth.toFixed(2)} × {dims.mmHeight.toFixed(2)} mm
                </span>
                <span aria-hidden="true">·</span>
                <span>Drop an image onto the photo frame to upload</span>
                <span aria-hidden="true">·</span>
                <span>Drag frame or custom text to reposition</span>
              </div>
            </div>
          </main>
        </div>
      )}

      {route === 'templates' && (
        <div className="no-print flex-1 flex flex-col overflow-hidden">
          <TemplatesGallery
            currentTemplateId={design.templateId}
            onSelectTemplate={(next) => {
              setDesign(next);
              setSelectedElement(null);
              setActiveSide('front');
              setPreviewMode('front');
              setRoute('designer');
              notify(`Loaded template: ${next.name}`);
            }}
          />
        </div>
      )}

      {route === 'print' && (
        <PrintLayoutView
          design={design}
          settings={printSettings}
          onUpdateSettings={setPrintSettings}
          onDownloadPrintPdf={handleExportPrintSheetPdf}
        />
      )}

      {route === 'projects' && (
        <div className="no-print flex-1 flex flex-col overflow-hidden">
          <SavedProjectsView
            projects={savedProjects}
            activeProjectId={design.id}
            onSaveCurrent={handleSaveProject}
            onLoadProject={(proj) => {
              setDesign(proj);
              setSelectedElement(null);
              setRoute('designer');
              notify(`Opened "${proj.name}"`);
            }}
            onDuplicateProject={(proj) => {
              const copy: CardDesign = {
                ...JSON.parse(JSON.stringify(proj)),
                id: `proj_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
                name: `${proj.name} (Copy)`,
                updatedAt: Date.now(),
              };
              const next = [copy, ...savedProjects];
              if (persistSavedProjects(next)) {
                setSavedProjects(next);
                notify(`Duplicated "${proj.name}"`);
              }
            }}
            onDeleteProject={(id) => {
              const next = savedProjects.filter((p) => p.id !== id);
              persistSavedProjects(next);
              setSavedProjects(next);
              notify('Project deleted');
            }}
            onImportProjectJson={(proj) => {
              const next = [proj, ...savedProjects];
              if (persistSavedProjects(next)) {
                setSavedProjects(next);
                setDesign(proj);
                setRoute('designer');
                notify(`Imported "${proj.name}"`);
              }
            }}
          />
        </div>
      )}

      {/* Hidden Clean Offscreen Export Stage (Always mounted for instant PNG/JPG/PDF) */}
      <div
        aria-hidden="true"
        className="no-print fixed -left-[9999px] top-0 pointer-events-none opacity-100"
      >
        <CardCanvasRenderer design={design} side="front" cardRef={frontExportRef} />
        <CardCanvasRenderer design={design} side="back" cardRef={backExportRef} />
      </div>

      {/* Export Modal */}
      <ExportModal
        open={exportOpen}
        onClose={() => setExportOpen(false)}
        design={design}
        onExportImage={handleExportImage}
        onExportSinglePdf={handleExportSinglePdf}
        onExportPrintSheetPdf={handleExportPrintSheetPdf}
        onOpenPrintLayout={() => setRoute('print')}
      />

      {/* Non-intrusive Toast Notification */}
      {toastMsg && (
        <div className="no-print fixed bottom-5 right-5 z-50 bg-slate-900 text-white text-xs font-medium px-4 py-2.5 rounded-lg shadow-lg">
          {toastMsg}
        </div>
      )}
    </div>
  );
}
