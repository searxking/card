import React, { useRef, useState } from 'react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ImagePlus,
  Layers,
  Palette,
  Plus,
  RotateCcw,
  Trash2,
  Type,
  Upload,
  UserSquare2,
} from 'lucide-react';
import {
  CARD_DIMENSIONS,
  CardDesign,
  CustomTextLayer,
  MetaIconType,
  PatternType,
} from '../types/card';
import { readImageFileAsDataUrl } from '../utils/storage';

interface EditorLeftPanelProps {
  design: CardDesign;
  activeSide: 'front' | 'back';
  activeTab: 'fields' | 'photo' | 'style';
  onTabChange: (tab: 'fields' | 'photo' | 'style') => void;
  onUpdateDesign: (updater: (prev: CardDesign) => CardDesign) => void;
  onUploadPhotoFile: (file: File) => void;
  selectedCustomTextId: string | null;
  onSelectCustomText: (id: string | null) => void;
}

const COLOR_THEMES = [
  {
    name: 'Official Ice',
    bg: '#f6f8f6',
    bgEnd: '#eef3ef',
    headerText: '#1e2959',
    subHeaderText: '#334155',
    primaryText: '#0f172a',
    mutedText: '#475569',
    accent: '#284596',
    footerBg: '#1e3470',
    footerText: '#ffffff',
  },
  {
    name: 'Cobalt Slate',
    bg: '#ffffff',
    bgEnd: '#f1f5f9',
    headerText: '#ffffff',
    subHeaderText: '#94a3b8',
    primaryText: '#0f172a',
    mutedText: '#475569',
    accent: '#1d4ed8',
    footerBg: '#0f172a',
    footerText: '#f8fafc',
  },
  {
    name: 'Forest Crest',
    bg: '#ffffff',
    bgEnd: '#ecfdf5',
    headerText: '#ffffff',
    subHeaderText: '#a7f3d0',
    primaryText: '#064e3b',
    mutedText: '#475569',
    accent: '#059669',
    footerBg: '#064e3b',
    footerText: '#ffffff',
  },
  {
    name: 'Obsidian Gold',
    bg: '#0f172a',
    bgEnd: '#1e293b',
    headerText: '#f8fafc',
    subHeaderText: '#d4af37',
    primaryText: '#f8fafc',
    mutedText: '#cbd5e1',
    accent: '#d4af37',
    footerBg: '#d4af37',
    footerText: '#0f172a',
  },
  {
    name: 'Clean Ivory',
    bg: '#ffffff',
    bgEnd: '#f8fafc',
    headerText: '#1e293b',
    subHeaderText: '#64748b',
    primaryText: '#0f172a',
    mutedText: '#64748b',
    accent: '#334155',
    footerBg: '#1e293b',
    footerText: '#ffffff',
  },
];

export function EditorLeftPanel({
  design,
  activeSide,
  activeTab,
  onTabChange,
  onUpdateDesign,
  onUploadPhotoFile,
  selectedCustomTextId,
  onSelectCustomText,
}: EditorLeftPanelProps) {
  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const bgImageInputRef = useRef<HTMLInputElement | null>(null);
  const sigInputRef = useRef<HTMLInputElement | null>(null);
  const leftEmblemInputRef = useRef<HTMLInputElement | null>(null);
  const rightEmblemInputRef = useRef<HTMLInputElement | null>(null);
  const [dropActive, setDropActive] = useState(false);

  const dims = CARD_DIMENSIONS[design.orientation];
  const sideCustomTexts = design.customTexts.filter((t) => t.side === activeSide);

  const addCustomText = () => {
    const id = `txt_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`;
    const isDark = design.background.color.toLowerCase() === '#0f172a';
    const newLayer: CustomTextLayer = {
      id,
      side: activeSide,
      text: 'Custom Label',
      x: Math.round(dims.width / 2 - 48),
      y: Math.round(dims.height / 2 - 12),
      fontSize: 13,
      fontWeight: '600',
      color: isDark ? '#f8fafc' : '#0f172a',
      align: 'left',
      uppercase: false,
      letterSpacing: 0,
    };
    onUpdateDesign((prev) => ({
      ...prev,
      updatedAt: Date.now(),
      customTexts: [...prev.customTexts, newLayer],
    }));
    onSelectCustomText(id);
  };

  const handleImageAssetUpload = async (
    file: File,
    onDone: (dataUrl: string) => void
  ) => {
    const url = await readImageFileAsDataUrl(file, 1000);
    onDone(url);
  };

  return (
    <aside className="w-full lg:w-[328px] shrink-0 bg-white border-b lg:border-b-0 lg:border-r border-slate-200 flex flex-col lg:h-[calc(100vh-61px)]">
      {/* Segmented Panel Tabs */}
      <div className="p-3 border-b border-slate-200 shrink-0">
        <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg">
          <button
            type="button"
            onClick={() => onTabChange('fields')}
            className={`flex items-center justify-center gap-1.5 py-2 px-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
              activeTab === 'fields'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Type className="w-3.5 h-3.5" />
            <span>Fields</span>
          </button>
          <button
            type="button"
            onClick={() => onTabChange('photo')}
            className={`flex items-center justify-center gap-1.5 py-2 px-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
              activeTab === 'photo'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <UserSquare2 className="w-3.5 h-3.5" />
            <span>Photo</span>
          </button>
          <button
            type="button"
            onClick={() => onTabChange('style')}
            className={`flex items-center justify-center gap-1.5 py-2 px-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
              activeTab === 'style'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Palette className="w-3.5 h-3.5" />
            <span>Style</span>
          </button>
        </div>
      </div>

      {/* Scrollable Inspector Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {activeTab === 'fields' && activeSide === 'front' && (
          <>
            {/* Header & Emblems */}
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold text-slate-900">Card Header</h3>
                <label className="flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={design.front.showHeader}
                    onChange={(e) =>
                      onUpdateDesign((p) => ({
                        ...p,
                        updatedAt: Date.now(),
                        front: { ...p.front, showHeader: e.target.checked },
                      }))
                    }
                    className="rounded border-slate-300 text-blue-700"
                  />
                  <span>Show</span>
                </label>
              </div>
              {design.front.showHeader && (
                <div className="space-y-2.5">
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Title
                    </label>
                    <input
                      type="text"
                      value={design.front.title}
                      onChange={(e) =>
                        onUpdateDesign((p) => ({
                          ...p,
                          updatedAt: Date.now(),
                          front: { ...p.front, title: e.target.value },
                        }))
                      }
                      className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-md focus:outline-none focus:border-blue-600"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Subtitle / Authority
                    </label>
                    <input
                      type="text"
                      value={design.front.subtitle}
                      onChange={(e) =>
                        onUpdateDesign((p) => ({
                          ...p,
                          updatedAt: Date.now(),
                          front: { ...p.front, subtitle: e.target.value },
                        }))
                      }
                      className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-md focus:outline-none focus:border-blue-600"
                    />
                  </div>

                  {/* Left & Right Emblem Pickers */}
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] font-medium text-slate-600 mb-1">
                        Left Crest
                      </label>
                      <select
                        value={design.front.leftEmblem}
                        onChange={(e) => {
                          const val = e.target.value as typeof design.front.leftEmblem;
                          if (val === 'custom' && !design.front.leftEmblemCustomSrc) {
                            leftEmblemInputRef.current?.click();
                          }
                          onUpdateDesign((p) => ({
                            ...p,
                            updatedAt: Date.now(),
                            front: { ...p.front, leftEmblem: val },
                          }));
                        }}
                        className="w-full px-2 py-1.5 text-xs border border-slate-200 rounded-md bg-white"
                      >
                        <option value="crest-green">Provincial Crest</option>
                        <option value="crest-shield">Shield Crest</option>
                        <option value="crest-corp">Corporate Mark</option>
                        <option value="custom">Custom Logo...</option>
                        <option value="none">None</option>
                      </select>
                      <input
                        ref={leftEmblemInputRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            handleImageAssetUpload(file, (url) =>
                              onUpdateDesign((p) => ({
                                ...p,
                                updatedAt: Date.now(),
                                front: {
                                  ...p.front,
                                  leftEmblem: 'custom',
                                  leftEmblemCustomSrc: url,
                                },
                              }))
                            );
                          }
                        }}
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-medium text-slate-600 mb-1">
                        Right Badge
                      </label>
                      <select
                        value={design.front.rightEmblem}
                        onChange={(e) => {
                          const val = e.target.value as typeof design.front.rightEmblem;
                          if (val === 'custom' && !design.front.rightEmblemCustomSrc) {
                            rightEmblemInputRef.current?.click();
                          }
                          onUpdateDesign((p) => ({
                            ...p,
                            updatedAt: Date.now(),
                            front: { ...p.front, rightEmblem: val },
                          }));
                        }}
                        className="w-full px-2 py-1.5 text-xs border border-slate-200 rounded-md bg-white"
                      >
                        <option value="badge-police">Official Badge</option>
                        <option value="badge-verified">Verified Mark</option>
                        <option value="badge-star">Executive Star</option>
                        <option value="custom">Custom Logo...</option>
                        <option value="none">None</option>
                      </select>
                      <input
                        ref={rightEmblemInputRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            handleImageAssetUpload(file, (url) =>
                              onUpdateDesign((p) => ({
                                ...p,
                                updatedAt: Date.now(),
                                front: {
                                  ...p.front,
                                  rightEmblem: 'custom',
                                  rightEmblemCustomSrc: url,
                                },
                              }))
                            );
                          }
                        }}
                      />
                    </div>
                  </div>
                </div>
              )}
            </section>

            <hr className="border-slate-200" />

            {/* Identity Block */}
            <section className="space-y-2.5">
              <h3 className="text-xs font-semibold text-slate-900">Primary Identity</h3>
              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">
                  Card / License Number
                </label>
                <input
                  type="text"
                  value={design.front.cardNumber}
                  onChange={(e) =>
                    onUpdateDesign((p) => ({
                      ...p,
                      updatedAt: Date.now(),
                      front: { ...p.front, cardNumber: e.target.value },
                    }))
                  }
                  className="w-full px-2.5 py-1.5 text-xs font-mono-tabular border border-slate-200 rounded-md focus:outline-none focus:border-blue-600"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  value={design.front.fullName}
                  onChange={(e) =>
                    onUpdateDesign((p) => ({
                      ...p,
                      updatedAt: Date.now(),
                      front: { ...p.front, fullName: e.target.value },
                    }))
                  }
                  className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-md focus:outline-none focus:border-blue-600"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">
                  Father / Role / Secondary Line
                </label>
                <input
                  type="text"
                  value={design.front.secondaryLine}
                  onChange={(e) =>
                    onUpdateDesign((p) => ({
                      ...p,
                      updatedAt: Date.now(),
                      front: { ...p.front, secondaryLine: e.target.value },
                    }))
                  }
                  className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-md focus:outline-none focus:border-blue-600"
                />
              </div>
            </section>

            <hr className="border-slate-200" />

            {/* Structured Meta Fields */}
            <section className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold text-slate-900">Data Fields</h3>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateDesign((p) => ({
                      ...p,
                      updatedAt: Date.now(),
                      front: {
                        ...p.front,
                        metaFields: [
                          ...p.front.metaFields,
                          {
                            id: `f_${Date.now()}`,
                            label: 'NEW FIELD',
                            value: 'Value',
                            icon: 'id',
                          },
                        ],
                      },
                    }))
                  }
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-700 hover:text-blue-800"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Field</span>
                </button>
              </div>

              <div className="space-y-2">
                {design.front.metaFields.map((field, idx) => (
                  <div
                    key={field.id}
                    className="p-2 border border-slate-200 rounded-md bg-slate-50/70 space-y-1.5"
                  >
                    <div className="flex items-center gap-1.5">
                      <input
                        type="text"
                        value={field.label}
                        placeholder="Label"
                        onChange={(e) =>
                          onUpdateDesign((p) => ({
                            ...p,
                            updatedAt: Date.now(),
                            front: {
                              ...p.front,
                              metaFields: p.front.metaFields.map((f, i) =>
                                i === idx ? { ...f, label: e.target.value } : f
                              ),
                            },
                          }))
                        }
                        className="flex-1 px-2 py-1 text-[11px] font-medium border border-slate-200 rounded bg-white"
                      />
                      <select
                        value={field.icon}
                        onChange={(e) =>
                          onUpdateDesign((p) => ({
                            ...p,
                            updatedAt: Date.now(),
                            front: {
                              ...p.front,
                              metaFields: p.front.metaFields.map((f, i) =>
                                i === idx
                                  ? { ...f, icon: e.target.value as MetaIconType }
                                  : f
                              ),
                            },
                          }))
                        }
                        className="px-1.5 py-1 text-[11px] border border-slate-200 rounded bg-white"
                      >
                        <option value="calendar">Calendar</option>
                        <option value="id">ID</option>
                        <option value="building">Office</option>
                        <option value="shield">Shield</option>
                        <option value="map">Pin</option>
                        <option value="phone">Phone</option>
                        <option value="mail">Mail</option>
                        <option value="none">No Icon</option>
                      </select>
                      <button
                        type="button"
                        title="Remove field"
                        onClick={() =>
                          onUpdateDesign((p) => ({
                            ...p,
                            updatedAt: Date.now(),
                            front: {
                              ...p.front,
                              metaFields: p.front.metaFields.filter((_, i) => i !== idx),
                            },
                          }))
                        }
                        className="p-1 text-slate-400 hover:text-red-600"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <input
                      type="text"
                      value={field.value}
                      placeholder="Value"
                      onChange={(e) =>
                        onUpdateDesign((p) => ({
                          ...p,
                          updatedAt: Date.now(),
                          front: {
                            ...p.front,
                            metaFields: p.front.metaFields.map((f, i) =>
                              i === idx ? { ...f, value: e.target.value } : f
                            ),
                          },
                        }))
                      }
                      className="w-full px-2 py-1 text-xs font-mono-tabular border border-slate-200 rounded bg-white"
                    />
                  </div>
                ))}
              </div>
            </section>

            <hr className="border-slate-200" />

            {/* Address Block */}
            <section className="space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold text-slate-900">Address / Note Block</h3>
                <label className="flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={design.front.showAddress}
                    onChange={(e) =>
                      onUpdateDesign((p) => ({
                        ...p,
                        updatedAt: Date.now(),
                        front: { ...p.front, showAddress: e.target.checked },
                      }))
                    }
                    className="rounded border-slate-300 text-blue-700"
                  />
                  <span>Show</span>
                </label>
              </div>
              {design.front.showAddress && (
                <div className="space-y-2">
                  <input
                    type="text"
                    value={design.front.addressLabel}
                    onChange={(e) =>
                      onUpdateDesign((p) => ({
                        ...p,
                        updatedAt: Date.now(),
                        front: { ...p.front, addressLabel: e.target.value },
                      }))
                    }
                    className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-md"
                  />
                  <textarea
                    rows={2}
                    value={design.front.addressValue}
                    onChange={(e) =>
                      onUpdateDesign((p) => ({
                        ...p,
                        updatedAt: Date.now(),
                        front: { ...p.front, addressValue: e.target.value },
                      }))
                    }
                    className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-md resize-none"
                  />
                </div>
              )}
            </section>

            {/* Vehicle Entitlements (if enabled or available) */}
            {design.front.entitlements.length > 0 && (
              <>
                <hr className="border-slate-200" />
                <section className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-semibold text-slate-900">
                      Vehicle Categories
                    </h3>
                    <label className="flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={design.front.showEntitlements}
                        onChange={(e) =>
                          onUpdateDesign((p) => ({
                            ...p,
                            updatedAt: Date.now(),
                            front: { ...p.front, showEntitlements: e.target.checked },
                          }))
                        }
                        className="rounded border-slate-300 text-blue-700"
                      />
                      <span>Show</span>
                    </label>
                  </div>
                  {design.front.showEntitlements && (
                    <div className="grid grid-cols-2 gap-1.5">
                      {design.front.entitlements.map((ent) => (
                        <button
                          key={ent.id}
                          type="button"
                          onClick={() =>
                            onUpdateDesign((p) => ({
                              ...p,
                              updatedAt: Date.now(),
                              front: {
                                ...p.front,
                                entitlements: p.front.entitlements.map((item) =>
                                  item.id === ent.id
                                    ? { ...item, enabled: !item.enabled }
                                    : item
                                ),
                              },
                            }))
                          }
                          className={`px-2 py-1.5 text-[11px] font-medium rounded border text-left truncate transition-colors ${
                            ent.enabled
                              ? 'bg-blue-50 border-blue-600 text-blue-900'
                              : 'bg-white border-slate-200 text-slate-500 hover:border-slate-300'
                          }`}
                        >
                          {ent.enabled ? '✓ ' : '✕ '}
                          {ent.label}
                        </button>
                      ))}
                    </div>
                  )}
                </section>
              </>
            )}

            <hr className="border-slate-200" />

            {/* QR, Signature & Footer */}
            <section className="space-y-3">
              <h3 className="text-xs font-semibold text-slate-900">
                QR, Signature & Footer
              </h3>

              <div className="space-y-1.5">
                <label className="flex items-center justify-between text-xs text-slate-700 cursor-pointer">
                  <span>Show QR Code</span>
                  <input
                    type="checkbox"
                    checked={design.front.showQr}
                    onChange={(e) =>
                      onUpdateDesign((p) => ({
                        ...p,
                        updatedAt: Date.now(),
                        front: { ...p.front, showQr: e.target.checked },
                      }))
                    }
                    className="rounded border-slate-300 text-blue-700"
                  />
                </label>
                {design.front.showQr && (
                  <input
                    type="text"
                    value={design.front.qrValue}
                    placeholder="QR payload or URL"
                    onChange={(e) =>
                      onUpdateDesign((p) => ({
                        ...p,
                        updatedAt: Date.now(),
                        front: { ...p.front, qrValue: e.target.value },
                      }))
                    }
                    className="w-full px-2.5 py-1.5 text-xs font-mono-tabular border border-slate-200 rounded-md"
                  />
                )}
              </div>

              <div className="space-y-1.5">
                <label className="flex items-center justify-between text-xs text-slate-700 cursor-pointer">
                  <span>Show Signature</span>
                  <input
                    type="checkbox"
                    checked={design.front.showSignature}
                    onChange={(e) =>
                      onUpdateDesign((p) => ({
                        ...p,
                        updatedAt: Date.now(),
                        front: { ...p.front, showSignature: e.target.checked },
                      }))
                    }
                    className="rounded border-slate-300 text-blue-700"
                  />
                </label>
                {design.front.showSignature && (
                  <div className="space-y-1.5">
                    <input
                      type="text"
                      value={design.front.signatureLabel}
                      onChange={(e) =>
                        onUpdateDesign((p) => ({
                          ...p,
                          updatedAt: Date.now(),
                          front: { ...p.front, signatureLabel: e.target.value },
                        }))
                      }
                      className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-md"
                    />
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => sigInputRef.current?.click()}
                        className="flex-1 px-2.5 py-1.5 text-[11px] font-medium border border-slate-200 rounded-md hover:bg-slate-50"
                      >
                        Upload Signature PNG
                      </button>
                      {design.front.signatureSrc && (
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateDesign((p) => ({
                              ...p,
                              updatedAt: Date.now(),
                              front: { ...p.front, signatureSrc: null },
                            }))
                          }
                          className="px-2 py-1.5 text-[11px] text-red-600 border border-slate-200 rounded-md"
                        >
                          Reset
                        </button>
                      )}
                      <input
                        ref={sigInputRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) {
                            handleImageAssetUpload(f, (url) =>
                              onUpdateDesign((p) => ({
                                ...p,
                                updatedAt: Date.now(),
                                front: { ...p.front, signatureSrc: url },
                              }))
                            );
                          }
                        }}
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="flex items-center justify-between text-xs text-slate-700 cursor-pointer">
                  <span>Show Footer Ribbon</span>
                  <input
                    type="checkbox"
                    checked={design.front.showFooterRibbon}
                    onChange={(e) =>
                      onUpdateDesign((p) => ({
                        ...p,
                        updatedAt: Date.now(),
                        front: { ...p.front, showFooterRibbon: e.target.checked },
                      }))
                    }
                    className="rounded border-slate-300 text-blue-700"
                  />
                </label>
                {design.front.showFooterRibbon && (
                  <input
                    type="text"
                    value={design.front.footerRibbonText}
                    onChange={(e) =>
                      onUpdateDesign((p) => ({
                        ...p,
                        updatedAt: Date.now(),
                        front: { ...p.front, footerRibbonText: e.target.value },
                      }))
                    }
                    className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-md"
                  />
                )}
              </div>
            </section>
          </>
        )}

        {activeTab === 'fields' && activeSide === 'back' && (
          <>
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold text-slate-900">Back Header & Stripe</h3>
                <label className="flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={design.back.showMagStripe}
                    onChange={(e) =>
                      onUpdateDesign((p) => ({
                        ...p,
                        updatedAt: Date.now(),
                        back: { ...p.back, showMagStripe: e.target.checked },
                      }))
                    }
                    className="rounded border-slate-300 text-blue-700"
                  />
                  <span>Mag Stripe</span>
                </label>
              </div>
              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">
                  Back Title
                </label>
                <input
                  type="text"
                  value={design.back.headerTitle}
                  onChange={(e) =>
                    onUpdateDesign((p) => ({
                      ...p,
                      updatedAt: Date.now(),
                      back: { ...p.back, headerTitle: e.target.value },
                    }))
                  }
                  className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-md"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">
                  Back Subtitle
                </label>
                <input
                  type="text"
                  value={design.back.headerSubtitle}
                  onChange={(e) =>
                    onUpdateDesign((p) => ({
                      ...p,
                      updatedAt: Date.now(),
                      back: { ...p.back, headerSubtitle: e.target.value },
                    }))
                  }
                  className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-md"
                />
              </div>
            </section>

            <hr className="border-slate-200" />

            <section className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold text-slate-900">Back Details</h3>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateDesign((p) => ({
                      ...p,
                      updatedAt: Date.now(),
                      back: {
                        ...p.back,
                        infoBlocks: [
                          ...p.back.infoBlocks,
                          { id: `b_${Date.now()}`, label: 'DETAIL', value: 'Value' },
                        ],
                      },
                    }))
                  }
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-700"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Block</span>
                </button>
              </div>
              {design.back.infoBlocks.map((block, idx) => (
                <div
                  key={block.id}
                  className="p-2 border border-slate-200 rounded-md bg-slate-50/70 space-y-1.5"
                >
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={block.label}
                      onChange={(e) =>
                        onUpdateDesign((p) => ({
                          ...p,
                          updatedAt: Date.now(),
                          back: {
                            ...p.back,
                            infoBlocks: p.back.infoBlocks.map((b, i) =>
                              i === idx ? { ...b, label: e.target.value } : b
                            ),
                          },
                        }))
                      }
                      className="flex-1 px-2 py-1 text-[11px] border border-slate-200 rounded bg-white"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateDesign((p) => ({
                          ...p,
                          updatedAt: Date.now(),
                          back: {
                            ...p.back,
                            infoBlocks: p.back.infoBlocks.filter((_, i) => i !== idx),
                          },
                        }))
                      }
                      className="p-1 text-slate-400 hover:text-red-600"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <input
                    type="text"
                    value={block.value}
                    onChange={(e) =>
                      onUpdateDesign((p) => ({
                        ...p,
                        updatedAt: Date.now(),
                        back: {
                          ...p.back,
                          infoBlocks: p.back.infoBlocks.map((b, i) =>
                            i === idx ? { ...b, value: e.target.value } : b
                          ),
                        },
                      }))
                    }
                    className="w-full px-2 py-1 text-xs font-mono-tabular border border-slate-200 rounded bg-white"
                  />
                </div>
              ))}
            </section>

            <hr className="border-slate-200" />

            <section className="space-y-2.5">
              <h3 className="text-xs font-semibold text-slate-900">Notice & Codes</h3>
              <input
                type="text"
                value={design.back.termsTitle}
                onChange={(e) =>
                  onUpdateDesign((p) => ({
                    ...p,
                    updatedAt: Date.now(),
                    back: { ...p.back, termsTitle: e.target.value },
                  }))
                }
                className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-md"
              />
              <textarea
                rows={3}
                value={design.back.termsText}
                onChange={(e) =>
                  onUpdateDesign((p) => ({
                    ...p,
                    updatedAt: Date.now(),
                    back: { ...p.back, termsText: e.target.value },
                  }))
                }
                className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-md resize-none"
              />

              <label className="flex items-center justify-between text-xs text-slate-700 cursor-pointer pt-1">
                <span>Show Barcode</span>
                <input
                  type="checkbox"
                  checked={design.back.showBarcode}
                  onChange={(e) =>
                    onUpdateDesign((p) => ({
                      ...p,
                      updatedAt: Date.now(),
                      back: { ...p.back, showBarcode: e.target.checked },
                    }))
                  }
                  className="rounded border-slate-300 text-blue-700"
                />
              </label>
              {design.back.showBarcode && (
                <input
                  type="text"
                  value={design.back.barcodeValue}
                  onChange={(e) =>
                    onUpdateDesign((p) => ({
                      ...p,
                      updatedAt: Date.now(),
                      back: { ...p.back, barcodeValue: e.target.value },
                    }))
                  }
                  className="w-full px-2.5 py-1.5 text-xs font-mono-tabular border border-slate-200 rounded-md"
                />
              )}

              <label className="flex items-center justify-between text-xs text-slate-700 cursor-pointer">
                <span>Show Back QR Code</span>
                <input
                  type="checkbox"
                  checked={design.back.showQr}
                  onChange={(e) =>
                    onUpdateDesign((p) => ({
                      ...p,
                      updatedAt: Date.now(),
                      back: { ...p.back, showQr: e.target.checked },
                    }))
                  }
                  className="rounded border-slate-300 text-blue-700"
                />
              </label>
              {design.back.showQr && (
                <input
                  type="text"
                  value={design.back.qrValue}
                  onChange={(e) =>
                    onUpdateDesign((p) => ({
                      ...p,
                      updatedAt: Date.now(),
                      back: { ...p.back, qrValue: e.target.value },
                    }))
                  }
                  className="w-full px-2.5 py-1.5 text-xs font-mono-tabular border border-slate-200 rounded-md"
                />
              )}

              <label className="flex items-center justify-between text-xs text-slate-700 cursor-pointer">
                <span>Back Footer Ribbon</span>
                <input
                  type="checkbox"
                  checked={design.back.showFooterRibbon}
                  onChange={(e) =>
                    onUpdateDesign((p) => ({
                      ...p,
                      updatedAt: Date.now(),
                      back: { ...p.back, showFooterRibbon: e.target.checked },
                    }))
                  }
                  className="rounded border-slate-300 text-blue-700"
                />
              </label>
              {design.back.showFooterRibbon && (
                <input
                  type="text"
                  value={design.back.footerRibbonText}
                  onChange={(e) =>
                    onUpdateDesign((p) => ({
                      ...p,
                      updatedAt: Date.now(),
                      back: { ...p.back, footerRibbonText: e.target.value },
                    }))
                  }
                  className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-md"
                />
              )}
            </section>
          </>
        )}

        {/* Custom Freeform Text Layers (Available on both Front & Back) */}
        {activeTab === 'fields' && (
          <>
            <hr className="border-slate-200" />
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold text-slate-900">
                  Custom Text Layers ({activeSide === 'front' ? 'Front' : 'Back'})
                </h3>
                <button
                  type="button"
                  onClick={addCustomText}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold bg-slate-900 text-white rounded-md hover:bg-slate-800 whitespace-nowrap"
                >
                  <Plus className="w-3 h-3" />
                  <span>Add Text</span>
                </button>
              </div>

              {sideCustomTexts.length === 0 ? (
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  Add custom draggable text anywhere on the {activeSide} side. Double-click text on the card to edit inline.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {sideCustomTexts.map((layer) => {
                    const isSelected = selectedCustomTextId === layer.id;
                    return (
                      <div
                        key={layer.id}
                        onClick={() => onSelectCustomText(layer.id)}
                        className={`p-2.5 rounded-lg border space-y-2 transition-colors ${
                          isSelected
                            ? 'border-blue-600 bg-blue-50/40'
                            : 'border-slate-200 bg-slate-50/60'
                        }`}
                      >
                        <div className="flex items-center gap-1.5">
                          <input
                            type="text"
                            value={layer.text}
                            onChange={(e) =>
                              onUpdateDesign((p) => ({
                                ...p,
                                updatedAt: Date.now(),
                                customTexts: p.customTexts.map((t) =>
                                  t.id === layer.id ? { ...t, text: e.target.value } : t
                                ),
                              }))
                            }
                            className="flex-1 px-2 py-1 text-xs border border-slate-200 rounded bg-white"
                          />
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onUpdateDesign((p) => ({
                                ...p,
                                updatedAt: Date.now(),
                                customTexts: p.customTexts.filter((t) => t.id !== layer.id),
                              }));
                            }}
                            className="p-1 text-slate-400 hover:text-red-600"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="grid grid-cols-3 gap-1.5 items-center">
                          <div>
                            <label className="block text-[10px] text-slate-500">Size</label>
                            <input
                              type="number"
                              min={7}
                              max={36}
                              value={layer.fontSize}
                              onChange={(e) =>
                                onUpdateDesign((p) => ({
                                  ...p,
                                  updatedAt: Date.now(),
                                  customTexts: p.customTexts.map((t) =>
                                    t.id === layer.id
                                      ? { ...t, fontSize: Number(e.target.value) || 12 }
                                      : t
                                  ),
                                }))
                              }
                              className="w-full px-1.5 py-1 text-xs font-mono-tabular border border-slate-200 rounded bg-white"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] text-slate-500">Weight</label>
                            <select
                              value={layer.fontWeight}
                              onChange={(e) =>
                                onUpdateDesign((p) => ({
                                  ...p,
                                  updatedAt: Date.now(),
                                  customTexts: p.customTexts.map((t) =>
                                    t.id === layer.id
                                      ? {
                                          ...t,
                                          fontWeight: e.target.value as CustomTextLayer['fontWeight'],
                                        }
                                      : t
                                  ),
                                }))
                              }
                              className="w-full px-1.5 py-1 text-xs border border-slate-200 rounded bg-white"
                            >
                              <option value="400">Regular</option>
                              <option value="500">Medium</option>
                              <option value="600">SemiBold</option>
                              <option value="700">Bold</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-[10px] text-slate-500">Color</label>
                            <input
                              type="color"
                              value={layer.color}
                              onChange={(e) =>
                                onUpdateDesign((p) => ({
                                  ...p,
                                  updatedAt: Date.now(),
                                  customTexts: p.customTexts.map((t) =>
                                    t.id === layer.id ? { ...t, color: e.target.value } : t
                                  ),
                                }))
                              }
                              className="w-full h-7 rounded border border-slate-200 cursor-pointer bg-white"
                            />
                          </div>
                        </div>

                        <div className="flex items-center justify-between pt-0.5">
                          <div className="flex items-center gap-1">
                            {(['left', 'center', 'right'] as const).map((al) => (
                              <button
                                key={al}
                                type="button"
                                onClick={() =>
                                  onUpdateDesign((p) => ({
                                    ...p,
                                    updatedAt: Date.now(),
                                    customTexts: p.customTexts.map((t) =>
                                      t.id === layer.id ? { ...t, align: al } : t
                                    ),
                                  }))
                                }
                                className={`p-1 rounded border ${
                                  layer.align === al
                                    ? 'bg-slate-900 text-white border-slate-900'
                                    : 'bg-white text-slate-600 border-slate-200'
                                }`}
                              >
                                {al === 'left' ? (
                                  <AlignLeft className="w-3 h-3" />
                                ) : al === 'center' ? (
                                  <AlignCenter className="w-3 h-3" />
                                ) : (
                                  <AlignRight className="w-3 h-3" />
                                )}
                              </button>
                            ))}
                          </div>
                          <label className="flex items-center gap-1 text-[11px] text-slate-600 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={layer.uppercase}
                              onChange={(e) =>
                                onUpdateDesign((p) => ({
                                  ...p,
                                  updatedAt: Date.now(),
                                  customTexts: p.customTexts.map((t) =>
                                    t.id === layer.id ? { ...t, uppercase: e.target.checked } : t
                                  ),
                                }))
                              }
                            />
                            <span>Uppercase</span>
                          </label>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </>
        )}

        {/* PHOTO TAB */}
        {activeTab === 'photo' && (
          <>
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold text-slate-900">Portrait Photo</h3>
                <label className="flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={design.front.showPhoto}
                    onChange={(e) =>
                      onUpdateDesign((p) => ({
                        ...p,
                        updatedAt: Date.now(),
                        front: { ...p.front, showPhoto: e.target.checked },
                      }))
                    }
                    className="rounded border-slate-300 text-blue-700"
                  />
                  <span>Visible</span>
                </label>
              </div>

              {/* Drag & Drop Upload Box */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDropActive(true);
                }}
                onDragLeave={() => setDropActive(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDropActive(false);
                  const file = e.dataTransfer.files?.[0];
                  if (file && file.type.startsWith('image/')) {
                    onUploadPhotoFile(file);
                  }
                }}
                onClick={() => photoInputRef.current?.click()}
                className={`border-2 border-dashed rounded-lg p-4 text-center cursor-pointer transition-colors ${
                  dropActive
                    ? 'border-blue-600 bg-blue-50'
                    : 'border-slate-300 hover:border-slate-400 bg-slate-50/70'
                }`}
              >
                <Upload className="w-5 h-5 mx-auto text-slate-500 mb-1.5" />
                <div className="text-xs font-semibold text-slate-800">
                  Drop photo here or click to browse
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  PNG, JPG, or WebP · Drag directly onto card too
                </div>
                <input
                  ref={photoInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) onUploadPhotoFile(file);
                  }}
                />
              </div>

              {design.front.photo.src && (
                <button
                  type="button"
                  onClick={() =>
                    onUpdateDesign((p) => ({
                      ...p,
                      updatedAt: Date.now(),
                      front: {
                        ...p.front,
                        photo: { ...p.front.photo, src: null, zoom: 1, panX: 0, panY: 0 },
                      },
                    }))
                  }
                  className="w-full py-1.5 text-xs font-medium text-red-600 border border-red-200 rounded-md hover:bg-red-50"
                >
                  Remove Photo
                </button>
              )}
            </section>

            <hr className="border-slate-200" />

            <section className="space-y-3">
              <h3 className="text-xs font-semibold text-slate-900">Frame Shape & Size</h3>
              <div className="grid grid-cols-3 gap-1.5">
                {(['circle', 'rounded', 'square'] as const).map((shape) => (
                  <button
                    key={shape}
                    type="button"
                    onClick={() =>
                      onUpdateDesign((p) => ({
                        ...p,
                        updatedAt: Date.now(),
                        front: {
                          ...p.front,
                          photo: {
                            ...p.front.photo,
                            shape,
                            height:
                              shape === 'circle'
                                ? p.front.photo.width
                                : p.front.photo.height,
                          },
                        },
                      }))
                    }
                    className={`py-1.5 text-xs font-medium rounded-md border capitalize ${
                      design.front.photo.shape === shape
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {shape}
                  </button>
                ))}
              </div>

              <div className="space-y-2">
                <div>
                  <div className="flex justify-between text-[11px] text-slate-600 mb-1">
                    <span>Width</span>
                    <span className="font-mono-tabular">{design.front.photo.width} px</span>
                  </div>
                  <input
                    type="range"
                    min={56}
                    max={220}
                    value={design.front.photo.width}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      onUpdateDesign((p) => ({
                        ...p,
                        updatedAt: Date.now(),
                        front: {
                          ...p.front,
                          photo: {
                            ...p.front.photo,
                            width: val,
                            height:
                              p.front.photo.shape === 'circle' ? val : p.front.photo.height,
                          },
                        },
                      }));
                    }}
                    className="w-full accent-blue-700"
                  />
                </div>

                {design.front.photo.shape !== 'circle' && (
                  <div>
                    <div className="flex justify-between text-[11px] text-slate-600 mb-1">
                      <span>Height</span>
                      <span className="font-mono-tabular">{design.front.photo.height} px</span>
                    </div>
                    <input
                      type="range"
                      min={56}
                      max={240}
                      value={design.front.photo.height}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        onUpdateDesign((p) => ({
                          ...p,
                          updatedAt: Date.now(),
                          front: {
                            ...p.front,
                            photo: { ...p.front.photo, height: val },
                          },
                        }));
                      }}
                      className="w-full accent-blue-700"
                    />
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2 pt-1">
                  <div>
                    <label className="block text-[11px] text-slate-600 mb-1">Pos X</label>
                    <input
                      type="number"
                      value={design.front.photo.x}
                      onChange={(e) =>
                        onUpdateDesign((p) => ({
                          ...p,
                          updatedAt: Date.now(),
                          front: {
                            ...p.front,
                            photo: { ...p.front.photo, x: Number(e.target.value) || 0 },
                          },
                        }))
                      }
                      className="w-full px-2 py-1 text-xs font-mono-tabular border border-slate-200 rounded"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-600 mb-1">Pos Y</label>
                    <input
                      type="number"
                      value={design.front.photo.y}
                      onChange={(e) =>
                        onUpdateDesign((p) => ({
                          ...p,
                          updatedAt: Date.now(),
                          front: {
                            ...p.front,
                            photo: { ...p.front.photo, y: Number(e.target.value) || 0 },
                          },
                        }))
                      }
                      className="w-full px-2 py-1 text-xs font-mono-tabular border border-slate-200 rounded"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onUpdateDesign((p) => ({
                      ...p,
                      updatedAt: Date.now(),
                      front: {
                        ...p.front,
                        photo: {
                          ...p.front.photo,
                          x: Math.round((dims.width - p.front.photo.width) / 2),
                        },
                      },
                    }))
                  }
                  className="w-full py-1.5 text-xs font-medium border border-slate-200 rounded-md hover:bg-slate-50"
                >
                  Center Photo Horizontally
                </button>
              </div>
            </section>

            <hr className="border-slate-200" />

            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold text-slate-900">Zoom & Crop</h3>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateDesign((p) => ({
                      ...p,
                      updatedAt: Date.now(),
                      front: {
                        ...p.front,
                        photo: { ...p.front.photo, zoom: 1, panX: 0, panY: 0 },
                      },
                    }))
                  }
                  className="inline-flex items-center gap-1 text-[11px] text-slate-500 hover:text-slate-900"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset</span>
                </button>
              </div>

              <div>
                <div className="flex justify-between text-[11px] text-slate-600 mb-1">
                  <span>Image Zoom</span>
                  <span className="font-mono-tabular">{design.front.photo.zoom.toFixed(2)}x</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={2.8}
                  step={0.05}
                  value={design.front.photo.zoom}
                  onChange={(e) =>
                    onUpdateDesign((p) => ({
                      ...p,
                      updatedAt: Date.now(),
                      front: {
                        ...p.front,
                        photo: { ...p.front.photo, zoom: Number(e.target.value) },
                      },
                    }))
                  }
                  className="w-full accent-blue-700"
                />
              </div>

              <div>
                <div className="flex justify-between text-[11px] text-slate-600 mb-1">
                  <span>Pan Horizontal</span>
                  <span className="font-mono-tabular">{design.front.photo.panX}px</span>
                </div>
                <input
                  type="range"
                  min={-60}
                  max={60}
                  value={design.front.photo.panX}
                  onChange={(e) =>
                    onUpdateDesign((p) => ({
                      ...p,
                      updatedAt: Date.now(),
                      front: {
                        ...p.front,
                        photo: { ...p.front.photo, panX: Number(e.target.value) },
                      },
                    }))
                  }
                  className="w-full accent-blue-700"
                />
              </div>

              <div>
                <div className="flex justify-between text-[11px] text-slate-600 mb-1">
                  <span>Pan Vertical</span>
                  <span className="font-mono-tabular">{design.front.photo.panY}px</span>
                </div>
                <input
                  type="range"
                  min={-60}
                  max={60}
                  value={design.front.photo.panY}
                  onChange={(e) =>
                    onUpdateDesign((p) => ({
                      ...p,
                      updatedAt: Date.now(),
                      front: {
                        ...p.front,
                        photo: { ...p.front.photo, panY: Number(e.target.value) },
                      },
                    }))
                  }
                  className="w-full accent-blue-700"
                />
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <div>
                  <label className="block text-[11px] text-slate-600 mb-1">Border Width</label>
                  <input
                    type="number"
                    min={0}
                    max={8}
                    step={0.5}
                    value={design.front.photo.borderWidth}
                    onChange={(e) =>
                      onUpdateDesign((p) => ({
                        ...p,
                        updatedAt: Date.now(),
                        front: {
                          ...p.front,
                          photo: {
                            ...p.front.photo,
                            borderWidth: Number(e.target.value) || 0,
                          },
                        },
                      }))
                    }
                    className="w-full px-2 py-1 text-xs font-mono-tabular border border-slate-200 rounded"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-600 mb-1">Border Color</label>
                  <input
                    type="color"
                    value={design.front.photo.borderColor}
                    onChange={(e) =>
                      onUpdateDesign((p) => ({
                        ...p,
                        updatedAt: Date.now(),
                        front: {
                          ...p.front,
                          photo: { ...p.front.photo, borderColor: e.target.value },
                        },
                      }))
                    }
                    className="w-full h-7 rounded border border-slate-200 cursor-pointer"
                  />
                </div>
              </div>
            </section>
          </>
        )}

        {/* STYLE TAB */}
        {activeTab === 'style' && (
          <>
            {/* Orientation & Radius */}
            <section className="space-y-3">
              <h3 className="text-xs font-semibold text-slate-900">Card Dimensions</h3>
              <div className="grid grid-cols-2 gap-1.5">
                {(['portrait', 'landscape'] as const).map((ori) => (
                  <button
                    key={ori}
                    type="button"
                    onClick={() =>
                      onUpdateDesign((p) => ({
                        ...p,
                        updatedAt: Date.now(),
                        orientation: ori,
                        front: {
                          ...p.front,
                          photo:
                            ori === 'landscape'
                              ? { ...p.front.photo, x: 22, y: 78, width: 108, height: 132 }
                              : { ...p.front.photo, x: 102, y: 66, width: 120, height: 120 },
                        },
                      }))
                    }
                    className={`py-2 px-2 text-xs font-medium rounded-md border capitalize ${
                      design.orientation === ori
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {ori} ({ori === 'portrait' ? '54×85.6mm' : '85.6×54mm'})
                  </button>
                ))}
              </div>
              <div>
                <div className="flex justify-between text-[11px] text-slate-600 mb-1">
                  <span>Corner Radius</span>
                  <span className="font-mono-tabular">{design.cornerRadius} px</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={24}
                  value={design.cornerRadius}
                  onChange={(e) =>
                    onUpdateDesign((p) => ({
                      ...p,
                      updatedAt: Date.now(),
                      cornerRadius: Number(e.target.value),
                    }))
                  }
                  className="w-full accent-blue-700"
                />
              </div>
            </section>

            <hr className="border-slate-200" />

            {/* Background Surface */}
            <section className="space-y-3">
              <h3 className="text-xs font-semibold text-slate-900">Background</h3>
              <div className="grid grid-cols-3 gap-1.5">
                {(['solid', 'gradient', 'image'] as const).map((bgType) => (
                  <button
                    key={bgType}
                    type="button"
                    onClick={() =>
                      onUpdateDesign((p) => ({
                        ...p,
                        updatedAt: Date.now(),
                        background: { ...p.background, type: bgType },
                      }))
                    }
                    className={`py-1.5 text-xs font-medium rounded-md border capitalize ${
                      design.background.type === bgType
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {bgType}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] text-slate-600 mb-1">
                    {design.background.type === 'gradient' ? 'Start Color' : 'Fill Color'}
                  </label>
                  <input
                    type="color"
                    value={design.background.color}
                    onChange={(e) =>
                      onUpdateDesign((p) => ({
                        ...p,
                        updatedAt: Date.now(),
                        background: { ...p.background, color: e.target.value },
                      }))
                    }
                    className="w-full h-8 rounded border border-slate-200 cursor-pointer"
                  />
                </div>
                {design.background.type === 'gradient' && (
                  <div>
                    <label className="block text-[11px] text-slate-600 mb-1">End Color</label>
                    <input
                      type="color"
                      value={design.background.gradientEnd}
                      onChange={(e) =>
                        onUpdateDesign((p) => ({
                          ...p,
                          updatedAt: Date.now(),
                          background: { ...p.background, gradientEnd: e.target.value },
                        }))
                      }
                      className="w-full h-8 rounded border border-slate-200 cursor-pointer"
                    />
                  </div>
                )}
              </div>

              {design.background.type === 'gradient' && (
                <div>
                  <div className="flex justify-between text-[11px] text-slate-600 mb-1">
                    <span>Gradient Angle</span>
                    <span className="font-mono-tabular">{design.background.gradientAngle}°</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={360}
                    value={design.background.gradientAngle}
                    onChange={(e) =>
                      onUpdateDesign((p) => ({
                        ...p,
                        updatedAt: Date.now(),
                        background: { ...p.background, gradientAngle: Number(e.target.value) },
                      }))
                    }
                    className="w-full accent-blue-700"
                  />
                </div>
              )}

              {design.background.type === 'image' && (
                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={() => bgImageInputRef.current?.click()}
                    className="w-full flex items-center justify-center gap-1.5 py-2 text-xs font-medium border border-dashed border-slate-300 rounded-md hover:bg-slate-50"
                  >
                    <ImagePlus className="w-4 h-4 text-slate-500" />
                    <span>Upload Background Image</span>
                  </button>
                  <input
                    ref={bgImageInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        handleImageAssetUpload(f, (url) =>
                          onUpdateDesign((p) => ({
                            ...p,
                            updatedAt: Date.now(),
                            background: { ...p.background, type: 'image', imageSrc: url },
                          }))
                        );
                      }
                    }}
                  />
                  <div>
                    <div className="flex justify-between text-[11px] text-slate-600 mb-1">
                      <span>Image Opacity</span>
                      <span className="font-mono-tabular">
                        {Math.round(design.background.imageOpacity * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0.05}
                      max={1}
                      step={0.05}
                      value={design.background.imageOpacity}
                      onChange={(e) =>
                        onUpdateDesign((p) => ({
                          ...p,
                          updatedAt: Date.now(),
                          background: { ...p.background, imageOpacity: Number(e.target.value) },
                        }))
                      }
                      className="w-full accent-blue-700"
                    />
                  </div>
                </div>
              )}
            </section>

            <hr className="border-slate-200" />

            {/* Security Pattern Overlay */}
            <section className="space-y-2.5">
              <h3 className="text-xs font-semibold text-slate-900">Security Pattern</h3>
              <select
                value={design.background.pattern}
                onChange={(e) =>
                  onUpdateDesign((p) => ({
                    ...p,
                    updatedAt: Date.now(),
                    background: { ...p.background, pattern: e.target.value as PatternType },
                  }))
                }
                className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-md bg-white"
              >
                <option value="guilloche-map">Guilloche & Dotted Map</option>
                <option value="grid">Fine Micro-Grid</option>
                <option value="waves">Security Waves</option>
                <option value="dots">Dotted Matrix</option>
                <option value="none">None</option>
              </select>

              {design.background.pattern !== 'none' && (
                <div className="grid grid-cols-2 gap-2 items-center">
                  <div>
                    <div className="flex justify-between text-[11px] text-slate-600 mb-1">
                      <span>Opacity</span>
                      <span className="font-mono-tabular">
                        {Math.round(design.background.patternOpacity * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={design.background.patternOpacity}
                      onChange={(e) =>
                        onUpdateDesign((p) => ({
                          ...p,
                          updatedAt: Date.now(),
                          background: {
                            ...p.background,
                            patternOpacity: Number(e.target.value),
                          },
                        }))
                      }
                      className="w-full accent-blue-700"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-600 mb-1">Pattern Ink</label>
                    <input
                      type="color"
                      value={design.background.patternColor}
                      onChange={(e) =>
                        onUpdateDesign((p) => ({
                          ...p,
                          updatedAt: Date.now(),
                          background: { ...p.background, patternColor: e.target.value },
                        }))
                      }
                      className="w-full h-7 rounded border border-slate-200 cursor-pointer"
                    />
                  </div>
                </div>
              )}
            </section>

            <hr className="border-slate-200" />

            {/* Color Palettes */}
            <section className="space-y-3">
              <h3 className="text-xs font-semibold text-slate-900">Color Palettes</h3>
              <div className="grid grid-cols-5 gap-1.5">
                {COLOR_THEMES.map((theme) => (
                  <button
                    key={theme.name}
                    type="button"
                    title={theme.name}
                    onClick={() =>
                      onUpdateDesign((p) => ({
                        ...p,
                        updatedAt: Date.now(),
                        background: {
                          ...p.background,
                          color: theme.bg,
                          gradientEnd: theme.bgEnd,
                        },
                        front: {
                          ...p.front,
                          headerBannerBg:
                            p.orientation === 'landscape' ? theme.footerBg : null,
                        },
                        colors: {
                          headerText: theme.headerText,
                          subHeaderText: theme.subHeaderText,
                          primaryText: theme.primaryText,
                          mutedText: theme.mutedText,
                          accent: theme.accent,
                          footerBg: theme.footerBg,
                          footerText: theme.footerText,
                        },
                      }))
                    }
                    className="h-7 rounded border border-slate-300 overflow-hidden flex flex-col hover:scale-105 transition-transform"
                  >
                    <span className="flex-1 w-full" style={{ backgroundColor: theme.bg }} />
                    <span className="h-2.5 w-full" style={{ backgroundColor: theme.footerBg }} />
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    ['headerText', 'Header Text'],
                    ['primaryText', 'Primary Text'],
                    ['accent', 'Accent & Icons'],
                    ['footerBg', 'Ribbon Fill'],
                  ] as const
                ).map(([key, label]) => (
                  <div key={key}>
                    <label className="block text-[11px] text-slate-600 mb-1">{label}</label>
                    <input
                      type="color"
                      value={design.colors[key]}
                      onChange={(e) =>
                        onUpdateDesign((p) => ({
                          ...p,
                          updatedAt: Date.now(),
                          colors: { ...p.colors, [key]: e.target.value },
                        }))
                      }
                      className="w-full h-7 rounded border border-slate-200 cursor-pointer"
                    />
                  </div>
                ))}
              </div>
            </section>

            <hr className="border-slate-200" />

            {/* Back Background Matching */}
            <section className="space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold text-slate-900">Back Background</h3>
                <label className="flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={design.back.backgroundSameAsFront}
                    onChange={(e) =>
                      onUpdateDesign((p) => ({
                        ...p,
                        updatedAt: Date.now(),
                        back: { ...p.back, backgroundSameAsFront: e.target.checked },
                      }))
                    }
                    className="rounded border-slate-300 text-blue-700"
                  />
                  <span>Match Front</span>
                </label>
              </div>
              {!design.back.backgroundSameAsFront && (
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] text-slate-600 mb-1">Back Fill</label>
                    <input
                      type="color"
                      value={design.back.background.color}
                      onChange={(e) =>
                        onUpdateDesign((p) => ({
                          ...p,
                          updatedAt: Date.now(),
                          back: {
                            ...p.back,
                            background: { ...p.back.background, color: e.target.value },
                          },
                        }))
                      }
                      className="w-full h-7 rounded border border-slate-200 cursor-pointer"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-600 mb-1">Pattern</label>
                    <select
                      value={design.back.background.pattern}
                      onChange={(e) =>
                        onUpdateDesign((p) => ({
                          ...p,
                          updatedAt: Date.now(),
                          back: {
                            ...p.back,
                            background: {
                              ...p.back.background,
                              pattern: e.target.value as PatternType,
                            },
                          },
                        }))
                      }
                      className="w-full px-2 py-1 text-xs border border-slate-200 rounded bg-white"
                    >
                      <option value="guilloche-map">Guilloche</option>
                      <option value="grid">Grid</option>
                      <option value="waves">Waves</option>
                      <option value="dots">Dots</option>
                      <option value="none">None</option>
                    </select>
                  </div>
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </aside>
  );
}
