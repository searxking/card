import React, { useRef, useState } from 'react';
import { Copy, FolderOpen, Plus, Search, Trash2, Upload } from 'lucide-react';
import { CARD_DIMENSIONS, CardDesign } from '../types/card';
import { CardCanvasRenderer } from './CardCanvasRenderer';

interface SavedProjectsViewProps {
  projects: CardDesign[];
  activeProjectId: string;
  onSaveCurrent: () => void;
  onLoadProject: (project: CardDesign) => void;
  onDuplicateProject: (project: CardDesign) => void;
  onDeleteProject: (id: string) => void;
  onImportProjectJson: (project: CardDesign) => void;
}

export function SavedProjectsView({
  projects,
  activeProjectId,
  onSaveCurrent,
  onLoadProject,
  onDuplicateProject,
  onDeleteProject,
  onImportProjectJson,
}: SavedProjectsViewProps) {
  const [query, setQuery] = useState('');
  const importRef = useRef<HTMLInputElement | null>(null);

  const filtered = projects.filter((p) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      p.front.fullName.toLowerCase().includes(q) ||
      p.front.cardNumber.toLowerCase().includes(q)
    );
  });

  const exportJson = (project: CardDesign) => {
    const blob = new Blob([JSON.stringify(project, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${project.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'project'}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex-1 overflow-y-auto bg-slate-50 px-6 py-8">
      <div className="max-w-[1200px] mx-auto space-y-6">
        {/* Header Row */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-5">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Saved Projects
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Manage your saved card designs locally in this browser or back them up as JSON.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search projects..."
                className="pl-9 pr-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600 w-52"
              />
            </div>

            <button
              type="button"
              onClick={() => importRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-white border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 whitespace-nowrap"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Import JSON</span>
            </button>
            <input
              ref={importRef}
              type="file"
              accept="application/json"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                const reader = new FileReader();
                reader.onload = () => {
                  try {
                    const parsed = JSON.parse(reader.result as string) as CardDesign;
                    if (parsed && parsed.front && parsed.back) {
                      onImportProjectJson({
                        ...parsed,
                        id: `proj_${Date.now()}`,
                        updatedAt: Date.now(),
                      });
                    }
                  } catch {
                    // Ignore malformed json
                  }
                };
                reader.readAsText(file);
              }}
            />

            <button
              type="button"
              onClick={onSaveCurrent}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-slate-900 text-white rounded-lg hover:bg-slate-800 whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Save Active Card</span>
            </button>
          </div>
        </div>

        {/* Empty State */}
        {filtered.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
            <FolderOpen className="w-8 h-8 text-slate-400 mx-auto mb-3" />
            <h2 className="text-base font-semibold text-slate-900">
              {projects.length === 0 ? 'No saved projects yet' : 'No matching projects'}
            </h2>
            <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
              {projects.length === 0
                ? 'Save your active card design to revisit, duplicate, or export it anytime.'
                : 'Try adjusting your search query to find a saved card design.'}
            </p>
            {projects.length === 0 && (
              <button
                type="button"
                onClick={onSaveCurrent}
                className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-slate-900 text-white rounded-lg hover:bg-slate-800"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Save Active Card</span>
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((project) => {
              const dims = CARD_DIMENSIONS[project.orientation];
              const scale = project.orientation === 'portrait' ? 0.5 : 0.5;
              const isCurrent = project.id === activeProjectId;

              return (
                <div
                  key={project.id}
                  className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between"
                >
                  <div>
                    <div className="h-[270px] bg-slate-100/80 rounded-lg border border-slate-200/80 flex items-center justify-center overflow-hidden">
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
                          <CardCanvasRenderer design={project} side="front" />
                        </div>
                      </div>
                    </div>

                    <div className="mt-4">
                      <h3 className="text-base font-semibold text-slate-900 truncate">
                        {project.name}
                      </h3>
                      <div className="flex items-center gap-2 text-xs text-slate-500 mt-1">
                        <span className="capitalize">{project.orientation}</span>
                        <span aria-hidden="true">·</span>
                        <span>{project.front.fullName || 'Untitled'}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular">
                          {new Date(project.updatedAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onLoadProject(project)}
                      className="px-3.5 py-1.5 text-xs font-semibold bg-slate-900 text-white rounded-md hover:bg-slate-800 whitespace-nowrap"
                    >
                      {isCurrent ? 'Edit Active' : 'Open'}
                    </button>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        title="Duplicate project"
                        onClick={() => onDuplicateProject(project)}
                        className="p-1.5 text-slate-500 hover:text-slate-900 rounded hover:bg-slate-100"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        title="Export JSON backup"
                        onClick={() => exportJson(project)}
                        className="px-2 py-1 text-[11px] font-medium text-slate-600 hover:text-slate-900 rounded hover:bg-slate-100"
                      >
                        JSON
                      </button>
                      <button
                        type="button"
                        title="Delete project"
                        onClick={() => onDeleteProject(project.id)}
                        className="p-1.5 text-slate-400 hover:text-red-600 rounded hover:bg-red-50"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
