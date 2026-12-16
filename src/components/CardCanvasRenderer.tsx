import React, { useRef, useState } from 'react';
import {
  CARD_DIMENSIONS,
  CardBackground,
  CardDesign,
  CustomTextLayer,
} from '../types/card';
import {
  CardEmblem,
  DefaultSignatureSvg,
  FieldMetaIcon,
  SecurityPatternOverlay,
  VectorBarcode,
  VehicleCategoryGlyph,
} from './CardGraphics';
import { QrCodeImage } from './QrCodeImage';

export type SelectedElement =
  | { type: 'photo' }
  | { type: 'customText'; id: string }
  | null;

interface CardCanvasRendererProps {
  design: CardDesign;
  side: 'front' | 'back';
  interactive?: boolean;
  showGuides?: boolean;
  selectedElement?: SelectedElement;
  onSelectElement?: (el: SelectedElement) => void;
  onFocusSection?: (tab: 'fields' | 'photo' | 'style') => void;
  onUpdateDesign?: (updater: (prev: CardDesign) => CardDesign) => void;
  onUploadPhotoFile?: (file: File) => void;
  cardRef?: React.Ref<HTMLDivElement>;
}

function buildBackgroundStyle(bg: CardBackground): React.CSSProperties {
  if (bg.type === 'gradient') {
    return {
      background: `linear-gradient(${bg.gradientAngle}deg, ${bg.color}, ${bg.gradientEnd})`,
    };
  }
  return {
    backgroundColor: bg.color,
  };
}

export function CardCanvasRenderer({
  design,
  side,
  interactive = false,
  showGuides = false,
  selectedElement = null,
  onSelectElement,
  onFocusSection,
  onUpdateDesign,
  onUploadPhotoFile,
  cardRef,
}: CardCanvasRendererProps) {
  const dims = CARD_DIMENSIONS[design.orientation];
  const isPortrait = design.orientation === 'portrait';
  const [isPhotoDragOver, setIsPhotoDragOver] = useState(false);
  const [photoPanMode, setPhotoPanMode] = useState(false);
  const [editingTextId, setEditingTextId] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const activeBg =
    side === 'front'
      ? design.background
      : design.back.backgroundSameAsFront
        ? design.background
        : design.back.background;

  const { colors, front, back } = design;

  // Pointer drag for Photo Frame (move or pan) or Resize handle
  const startPhotoDrag = (e: React.PointerEvent, mode: 'move' | 'resize' | 'pan') => {
    if (!interactive || !onUpdateDesign) return;
    e.stopPropagation();
    e.preventDefault();
    onSelectElement?.({ type: 'photo' });

    const startX = e.clientX;
    const startY = e.clientY;
    const initPhoto = { ...front.photo };

    // Calculate live rendered scale so dragging feels 1:1 even when zoomed
    const rect = containerRef.current?.getBoundingClientRect();
    const scaleX = rect ? rect.width / dims.width : 1;
    const scaleY = rect ? rect.height / dims.height : 1;

    const handleMove = (ev: PointerEvent) => {
      const dx = (ev.clientX - startX) / scaleX;
      const dy = (ev.clientY - startY) / scaleY;

      onUpdateDesign((prev) => {
        const p = prev.front.photo;
        if (mode === 'move') {
          return {
            ...prev,
            updatedAt: Date.now(),
            front: {
              ...prev.front,
              photo: {
                ...p,
                x: Math.round(Math.max(-20, Math.min(dims.width - 24, initPhoto.x + dx))),
                y: Math.round(Math.max(-20, Math.min(dims.height - 24, initPhoto.y + dy))),
              },
            },
          };
        }
        if (mode === 'resize') {
          const nextW = Math.round(Math.max(48, Math.min(260, initPhoto.width + dx)));
          const nextH =
            p.shape === 'circle'
              ? nextW
              : Math.round(Math.max(48, Math.min(260, initPhoto.height + dy)));
          return {
            ...prev,
            updatedAt: Date.now(),
            front: {
              ...prev.front,
              photo: {
                ...p,
                width: nextW,
                height: nextH,
              },
            },
          };
        }
        // pan image inside frame
        return {
          ...prev,
          updatedAt: Date.now(),
          front: {
            ...prev.front,
            photo: {
              ...p,
              panX: Math.round(Math.max(-100, Math.min(100, initPhoto.panX + dx))),
              panY: Math.round(Math.max(-100, Math.min(100, initPhoto.panY + dy))),
            },
          },
        };
      });
    };

    const handleUp = () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
  };

  // Pointer drag for Custom Text Layers
  const startTextDrag = (e: React.PointerEvent, layer: CustomTextLayer) => {
    if (!interactive || !onUpdateDesign || editingTextId === layer.id) return;
    e.stopPropagation();
    e.preventDefault();
    onSelectElement?.({ type: 'customText', id: layer.id });

    const startX = e.clientX;
    const startY = e.clientY;
    const initX = layer.x;
    const initY = layer.y;
    const rect = containerRef.current?.getBoundingClientRect();
    const scaleX = rect ? rect.width / dims.width : 1;
    const scaleY = rect ? rect.height / dims.height : 1;

    const handleMove = (ev: PointerEvent) => {
      const dx = (ev.clientX - startX) / scaleX;
      const dy = (ev.clientY - startY) / scaleY;
      onUpdateDesign((prev) => ({
        ...prev,
        updatedAt: Date.now(),
        customTexts: prev.customTexts.map((item) =>
          item.id === layer.id
            ? {
                ...item,
                x: Math.round(Math.max(0, Math.min(dims.width - 30, initX + dx))),
                y: Math.round(Math.max(0, Math.min(dims.height - 18, initY + dy))),
              }
            : item
        ),
      }));
    };

    const handleUp = () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
  };

  const handlePhotoDrop = (e: React.DragEvent) => {
    if (!interactive || !onUploadPhotoFile) return;
    e.preventDefault();
    e.stopPropagation();
    setIsPhotoDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      onUploadPhotoFile(file);
    }
  };

  const toggleEntitlement = (id: string) => {
    if (!interactive || !onUpdateDesign) return;
    onUpdateDesign((prev) => ({
      ...prev,
      updatedAt: Date.now(),
      front: {
        ...prev.front,
        entitlements: prev.front.entitlements.map((ent) =>
          ent.id === id ? { ...ent, enabled: !ent.enabled } : ent
        ),
      },
    }));
  };

  const renderPhotoFrame = () => {
    if (!front.showPhoto) return null;
    const p = front.photo;
    const isSelected = interactive && selectedElement?.type === 'photo';
    const radiusStyle =
      p.shape === 'circle' ? '9999px' : p.shape === 'rounded' ? '10px' : '2px';

    return (
      <div
        onPointerDown={(e) => startPhotoDrag(e, photoPanMode && p.src ? 'pan' : 'move')}
        onClick={(e) => {
          if (!interactive) return;
          e.stopPropagation();
          onSelectElement?.({ type: 'photo' });
          onFocusSection?.('photo');
        }}
        onDragOver={(e) => {
          if (!interactive) return;
          e.preventDefault();
          e.stopPropagation();
          setIsPhotoDragOver(true);
        }}
        onDragLeave={() => setIsPhotoDragOver(false)}
        onDrop={handlePhotoDrop}
        style={{
          position: 'absolute',
          left: p.x,
          top: p.y,
          width: p.width,
          height: p.height,
          zIndex: 20,
        }}
        className={`group select-none ${interactive ? 'cursor-move' : ''}`}
      >
        <div
          style={{
            width: '100%',
            height: '100%',
            borderRadius: radiusStyle,
            border: `${p.borderWidth}px solid ${
              isPhotoDragOver ? '#2563eb' : p.borderColor
            }`,
            overflow: 'hidden',
            backgroundColor: '#e2e8f0',
            boxShadow: isSelected
              ? '0 0 0 2px #2563eb, 0 4px 12px rgba(15,23,42,0.18)'
              : '0 1px 3px rgba(15,23,42,0.08)',
          }}
          className="relative flex items-center justify-center"
        >
          {p.src ? (
            <img
              src={p.src}
              alt={front.fullName || 'Card Portrait'}
              referrerPolicy="no-referrer"
              draggable={false}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                transform: `translate(${p.panX}px, ${p.panY}px) scale(${p.zoom})`,
                transformOrigin: 'center center',
              }}
              className="pointer-events-none select-none"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-b from-slate-200 to-slate-300 text-slate-500">
              <svg
                viewBox="0 0 80 80"
                className="w-[74%] h-[74%] text-slate-400"
                fill="currentColor"
              >
                <path d="M40 14c-8.2 0-14 6.6-14 15.2 0 5.6 2.3 10.6 6 13.4-9.8 3.2-18.8 11.2-21 23.4h58c-2.2-12.2-11.2-20.2-21-23.4 3.7-2.8 6-7.8 6-13.4C54 20.6 48.2 14 40 14z" />
              </svg>
              {interactive && (
                <span className="text-[8px] font-semibold tracking-tight text-slate-600 -mt-1">
                  Drop Photo
                </span>
              )}
            </div>
          )}

          {isPhotoDragOver && (
            <div className="absolute inset-0 bg-blue-600/25 flex items-center justify-center">
              <span className="text-[10px] font-semibold text-white bg-blue-700 px-2 py-0.5 rounded">
                Drop Image
              </span>
            </div>
          )}
        </div>

        {/* Interactive selection handles */}
        {isSelected && (
          <>
            <div
              onPointerDown={(e) => startPhotoDrag(e, 'resize')}
              title="Drag to resize photo frame"
              className="absolute -bottom-1.5 -right-1.5 w-3.5 h-3.5 rounded-sm bg-blue-600 border-2 border-white shadow cursor-nwse-resize z-30"
            />
            {p.src && (
              <button
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  setPhotoPanMode((v) => !v);
                }}
                className="absolute -top-6 left-1/2 -translate-x-1/2 px-2 py-0.5 text-[9px] font-medium rounded bg-slate-900 text-white whitespace-nowrap shadow z-30"
              >
                {photoPanMode ? 'Panning Photo (Click for Move)' : 'Moving Frame (Click to Pan)'}
              </button>
            )}
          </>
        )}
      </div>
    );
  };

  const renderCustomTextLayers = () => {
    const layers = design.customTexts.filter((l) => l.side === side);
    return layers.map((layer) => {
      const isSelected =
        interactive &&
        selectedElement?.type === 'customText' &&
        selectedElement.id === layer.id;
      const isEditing = interactive && editingTextId === layer.id;

      return (
        <div
          key={layer.id}
          onPointerDown={(e) => startTextDrag(e, layer)}
          onClick={(e) => {
            if (!interactive) return;
            e.stopPropagation();
            onSelectElement?.({ type: 'customText', id: layer.id });
            onFocusSection?.('fields');
          }}
          onDoubleClick={(e) => {
            if (!interactive) return;
            e.stopPropagation();
            setEditingTextId(layer.id);
          }}
          style={{
            position: 'absolute',
            left: layer.x,
            top: layer.y,
            zIndex: 25,
            fontSize: `${layer.fontSize}px`,
            fontWeight: layer.fontWeight,
            color: layer.color,
            textAlign: layer.align,
            textTransform: layer.uppercase ? 'uppercase' : 'none',
            letterSpacing: `${layer.letterSpacing}px`,
            lineHeight: 1.25,
            minWidth: 40,
            maxWidth: dims.width - layer.x - 8,
          }}
          className={`select-none px-1 py-0.5 rounded-sm ${
            interactive ? 'cursor-move hover:outline hover:outline-1 hover:outline-blue-400/70' : ''
          } ${isSelected ? 'outline outline-1.5 outline-blue-600 bg-blue-500/5' : ''}`}
        >
          {isEditing ? (
            <input
              autoFocus
              value={layer.text}
              onChange={(e) =>
                onUpdateDesign?.((prev) => ({
                  ...prev,
                  updatedAt: Date.now(),
                  customTexts: prev.customTexts.map((t) =>
                    t.id === layer.id ? { ...t, text: e.target.value } : t
                  ),
                }))
              }
              onBlur={() => setEditingTextId(null)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === 'Escape') {
                  setEditingTextId(null);
                }
              }}
              onPointerDown={(e) => e.stopPropagation()}
              className="bg-white/90 text-slate-900 px-1 py-0 border border-blue-500 rounded text-inherit font-inherit outline-none w-full"
            />
          ) : (
            <span className="whitespace-pre-wrap break-words">{layer.text}</span>
          )}
        </div>
      );
    });
  };

  const renderFrontContent = () => {
    if (isPortrait) {
      // Portrait Layout (e.g. E-Driving License, VIP Pass, Blank Portrait)
      const photoBottom = front.showPhoto ? front.photo.y + front.photo.height : 62;
      const contentTop = Math.max(front.showHeader ? 58 : 16, photoBottom + 6);

      return (
        <>
          {/* Top Header */}
          {front.showHeader && (
            <div
              style={{
                backgroundColor: front.headerBannerBg || 'transparent',
              }}
              className="relative z-10 flex items-center justify-between px-3 pt-2.5 pb-1.5"
            >
              <CardEmblem
                type={front.leftEmblem}
                customSrc={front.leftEmblemCustomSrc}
                accent={colors.accent}
              />
              <div className="flex-1 text-center px-1.5 min-w-0">
                <div
                  style={{ color: colors.headerText }}
                  className="text-[12.5px] font-bold tracking-[0.06em] leading-tight truncate"
                >
                  {front.title}
                </div>
                {front.subtitle && (
                  <div
                    style={{ color: colors.subHeaderText }}
                    className="text-[8.5px] font-medium tracking-[0.08em] leading-tight mt-0.5 truncate"
                  >
                    {front.subtitle}
                  </div>
                )}
              </div>
              <CardEmblem
                type={front.rightEmblem}
                customSrc={front.rightEmblemCustomSrc}
                accent={colors.accent}
              />
            </div>
          )}

          {/* Photo Frame */}
          {renderPhotoFrame()}

          {/* Identity & Structured Data Body */}
          <div
            style={{
              position: 'absolute',
              top: contentTop,
              left: 0,
              right: 0,
              bottom: front.showFooterRibbon ? 25 : 8,
            }}
            className="z-10 flex flex-col px-4 overflow-hidden"
          >
            {/* Card Number + Name + Secondary */}
            <div className="text-center">
              {front.cardNumber && (
                <div
                  style={{ color: colors.headerText }}
                  className="text-[11px] font-bold tracking-wide font-mono-tabular leading-tight"
                >
                  {front.cardNumber}
                </div>
              )}
              {front.fullName && (
                <div
                  style={{ color: colors.primaryText }}
                  className="text-[13px] font-bold tracking-[0.02em] leading-snug mt-0.5 break-words"
                >
                  {front.fullName}
                </div>
              )}
              {front.secondaryLine && (
                <div
                  style={{ color: colors.primaryText }}
                  className="text-[9.5px] font-semibold leading-tight mt-0.5 break-words"
                >
                  {front.secondaryLine}
                </div>
              )}
            </div>

            {/* 2-Column Metadata Grid */}
            {front.metaFields.length > 0 && (
              <div className="grid grid-cols-2 gap-x-2.5 gap-y-2 mt-2.5 px-1">
                {front.metaFields.map((field) => (
                  <div key={field.id} className="flex items-start gap-1.5 min-w-0">
                    <FieldMetaIcon icon={field.icon} color={colors.accent} />
                    <div className="min-w-0 flex-1">
                      <div
                        style={{ color: colors.mutedText }}
                        className="text-[6.8px] font-semibold tracking-wider uppercase leading-none"
                      >
                        {field.label}
                      </div>
                      <div
                        style={{ color: colors.primaryText }}
                        className="text-[8.8px] font-bold font-mono-tabular leading-tight mt-0.5 truncate"
                      >
                        {field.value}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Address Row */}
            {front.showAddress && (
              <div className="flex items-start gap-1.5 mt-2 px-1">
                <FieldMetaIcon icon="map" color={colors.accent} />
                <div className="min-w-0 flex-1">
                  <div
                    style={{ color: colors.mutedText }}
                    className="text-[6.8px] font-semibold tracking-wider uppercase leading-none"
                  >
                    {front.addressLabel}
                  </div>
                  <div
                    style={{ color: colors.primaryText }}
                    className="text-[8px] font-bold leading-[1.22] mt-0.5 break-words"
                  >
                    {front.addressValue}
                  </div>
                </div>
              </div>
            )}

            {/* Vehicle Category Grid (4x2) */}
            {front.showEntitlements && front.entitlements.length > 0 && (
              <div className="mt-2 border border-slate-300/70 bg-white/40 rounded-[2px]">
                <div className="grid grid-cols-4 divide-x divide-y divide-slate-300/60">
                  {front.entitlements.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={(e) => {
                        if (!interactive) return;
                        e.stopPropagation();
                        toggleEntitlement(item.id);
                      }}
                      title={
                        interactive
                          ? `Click to toggle ${item.label}`
                          : undefined
                      }
                      className={`flex flex-col items-center justify-center py-1 px-0.5 text-center transition-colors ${
                        interactive ? 'hover:bg-blue-50/70 cursor-pointer' : 'cursor-default'
                      }`}
                    >
                      <VehicleCategoryGlyph
                        type={item.iconType}
                        enabled={item.enabled}
                        accent={colors.accent}
                      />
                      <span
                        style={{
                          color: item.enabled ? colors.primaryText : colors.mutedText,
                        }}
                        className="text-[5.8px] font-bold tracking-tight leading-[1.1] mt-0.5 uppercase"
                      >
                        {item.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Bottom QR + Signature Row */}
            {(front.showQr || front.showSignature) && (
              <div className="mt-auto mb-1.5 pt-1.5 flex items-end justify-between px-2">
                <div>
                  {front.showQr && (
                    <QrCodeImage
                      value={front.qrValue || front.cardNumber || front.fullName}
                      size={50}
                      darkColor={
                        design.templateId === 'vip-membership' ? '#f8fafc' : '#0f172a'
                      }
                    />
                  )}
                </div>

                {front.showSignature && (
                  <div className="flex flex-col items-center text-center">
                    {front.signatureSrc ? (
                      <img
                        src={front.signatureSrc}
                        alt="Signature"
                        referrerPolicy="no-referrer"
                        className="h-7 w-20 object-contain"
                      />
                    ) : (
                      <DefaultSignatureSvg color={colors.accent} />
                    )}
                    <div
                      style={{ color: colors.primaryText }}
                      className="text-[7px] font-semibold leading-[1.15] whitespace-pre-line -mt-1"
                    >
                      {front.signatureLabel}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Bottom Ribbon */}
          {front.showFooterRibbon && (
            <div
              style={{
                backgroundColor: colors.footerBg,
                color: colors.footerText,
              }}
              className="absolute bottom-0 inset-x-0 h-[24px] z-10 flex items-center justify-center px-3 text-[8.5px] font-medium tracking-[0.04em]"
            >
              <span className="truncate">{front.footerRibbonText}</span>
            </div>
          )}
        </>
      );
    }

    // Landscape Layout (Corporate ID, Student Pass, Blank Landscape)
    return (
      <>
        {/* Header Bar */}
        {front.showHeader && (
          <div
            style={{
              backgroundColor: front.headerBannerBg || colors.footerBg,
            }}
            className="relative z-10 flex items-center justify-between px-4 h-[58px]"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <CardEmblem
                type={front.leftEmblem}
                customSrc={front.leftEmblemCustomSrc}
                accent={colors.accent}
              />
              <div className="min-w-0">
                <div
                  style={{ color: colors.headerText }}
                  className="text-[13px] font-bold tracking-[0.05em] leading-tight truncate"
                >
                  {front.title}
                </div>
                {front.subtitle && (
                  <div
                    style={{ color: colors.subHeaderText }}
                    className="text-[8.5px] font-medium tracking-[0.07em] leading-tight mt-0.5 truncate"
                  >
                    {front.subtitle}
                  </div>
                )}
              </div>
            </div>
            <CardEmblem
              type={front.rightEmblem}
              customSrc={front.rightEmblemCustomSrc}
              accent={colors.accent}
            />
          </div>
        )}

        {/* Draggable Photo Frame */}
        {renderPhotoFrame()}

        {/* Card Number below photo area */}
        {front.cardNumber && (
          <div
            style={{
              position: 'absolute',
              left: front.photo.x,
              top: front.photo.y + front.photo.height + 6,
              width: front.photo.width,
              color: colors.accent,
            }}
            className="z-10 text-center text-[10px] font-bold font-mono-tabular tracking-wider"
          >
            {front.cardNumber}
          </div>
        )}

        {/* Right Details Column */}
        <div
          style={{
            position: 'absolute',
            top: front.showHeader ? 72 : 20,
            left: front.showPhoto ? Math.max(150, front.photo.x + front.photo.width + 16) : 22,
            right: 18,
            bottom: front.showFooterRibbon ? 28 : 12,
          }}
          className="z-10 flex flex-col overflow-hidden"
        >
          <div
            style={{ color: colors.primaryText }}
            className="text-[16px] font-bold tracking-tight leading-tight truncate"
          >
            {front.fullName}
          </div>
          {front.secondaryLine && (
            <div
              style={{ color: colors.mutedText }}
              className="text-[10px] font-medium leading-tight mt-0.5 truncate"
            >
              {front.secondaryLine}
            </div>
          )}

          {/* Meta Fields Grid */}
          {front.metaFields.length > 0 && (
            <div className="grid grid-cols-2 gap-x-3 gap-y-2.5 mt-3">
              {front.metaFields.map((field) => (
                <div key={field.id} className="flex items-start gap-1.5 min-w-0">
                  <FieldMetaIcon icon={field.icon} color={colors.accent} />
                  <div className="min-w-0 flex-1">
                    <div
                      style={{ color: colors.mutedText }}
                      className="text-[7px] font-semibold tracking-wider uppercase leading-none"
                    >
                      {field.label}
                    </div>
                    <div
                      style={{ color: colors.primaryText }}
                      className="text-[9.5px] font-bold font-mono-tabular leading-tight mt-0.5 truncate"
                    >
                      {field.value}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {front.showAddress && (
            <div className="mt-2.5">
              <div
                style={{ color: colors.mutedText }}
                className="text-[7px] font-semibold uppercase tracking-wider"
              >
                {front.addressLabel}
              </div>
              <div
                style={{ color: colors.primaryText }}
                className="text-[8.5px] font-semibold leading-snug mt-0.5"
              >
                {front.addressValue}
              </div>
            </div>
          )}

          {/* Bottom Row: Signature + QR */}
          <div className="mt-auto flex items-end justify-between pt-2">
            {front.showSignature ? (
              <div className="flex flex-col items-start">
                {front.signatureSrc ? (
                  <img
                    src={front.signatureSrc}
                    alt="Signature"
                    referrerPolicy="no-referrer"
                    className="h-6 w-20 object-contain"
                  />
                ) : (
                  <DefaultSignatureSvg color={colors.accent} />
                )}
                <span
                  style={{ color: colors.mutedText }}
                  className="text-[7.5px] font-semibold -mt-1"
                >
                  {front.signatureLabel}
                </span>
              </div>
            ) : (
              <div />
            )}

            {front.showQr && (
              <QrCodeImage
                value={front.qrValue || front.cardNumber || front.fullName}
                size={52}
                darkColor="#0f172a"
              />
            )}
          </div>
        </div>

        {/* Bottom Ribbon */}
        {front.showFooterRibbon && (
          <div
            style={{
              backgroundColor: colors.footerBg,
              color: colors.footerText,
            }}
            className="absolute bottom-0 inset-x-0 h-[24px] z-10 flex items-center justify-center px-3 text-[8.5px] font-medium tracking-[0.04em]"
          >
            <span className="truncate">{front.footerRibbonText}</span>
          </div>
        )}
      </>
    );
  };

  const renderBackContent = () => {
    const isDarkBack =
      activeBg.color.toLowerCase() === '#0f172a' ||
      design.templateId === 'vip-membership';
    const textPrimary = isDarkBack ? '#f8fafc' : colors.primaryText;
    const textMuted = isDarkBack ? '#cbd5e1' : colors.mutedText;

    return (
      <div className="relative z-10 flex flex-col h-full">
        {/* Optional Magnetic Stripe */}
        {back.showMagStripe && (
          <div
            style={{ backgroundColor: back.magStripeColor }}
            className="w-full h-[36px] mt-4 shrink-0"
          />
        )}

        <div className="flex-1 flex flex-col px-5 py-4 overflow-hidden">
          <div className="border-b border-slate-400/25 pb-2">
            <div
              style={{ color: isDarkBack ? colors.accent : colors.headerText }}
              className="text-[11px] font-bold tracking-[0.06em] uppercase"
            >
              {back.headerTitle}
            </div>
            {back.headerSubtitle && (
              <div
                style={{ color: textMuted }}
                className="text-[8.5px] font-medium tracking-wider mt-0.5"
              >
                {back.headerSubtitle}
              </div>
            )}
          </div>

          {/* Info Blocks */}
          {back.infoBlocks.length > 0 && (
            <div
              className={`grid ${
                isPortrait ? 'grid-cols-2' : 'grid-cols-2'
              } gap-2.5 mt-3`}
            >
              {back.infoBlocks.map((block) => (
                <div key={block.id} className="min-w-0">
                  <div
                    style={{ color: textMuted }}
                    className="text-[7px] font-semibold uppercase tracking-wider"
                  >
                    {block.label}
                  </div>
                  <div
                    style={{ color: textPrimary }}
                    className="text-[9.5px] font-bold font-mono-tabular mt-0.5 truncate"
                  >
                    {block.value}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Terms & Official Notice */}
          {back.termsText && (
            <div className="mt-3">
              <div
                style={{ color: textMuted }}
                className="text-[7.5px] font-bold uppercase tracking-wider"
              >
                {back.termsTitle}
              </div>
              <p
                style={{ color: textPrimary }}
                className="text-[8.2px] leading-[1.4] mt-1 opacity-90"
              >
                {back.termsText}
              </p>
            </div>
          )}

          {/* Bottom Barcode & QR */}
          <div className="mt-auto pt-3 flex items-end justify-between gap-3">
            {back.showBarcode ? (
              <VectorBarcode
                value={back.barcodeValue || front.cardNumber}
                color={textPrimary}
              />
            ) : (
              <div />
            )}

            {back.showQr && (
              <QrCodeImage
                value={back.qrValue || front.qrValue || front.cardNumber}
                size={isPortrait ? 58 : 48}
                darkColor={isDarkBack ? '#f8fafc' : '#0f172a'}
              />
            )}
          </div>
        </div>

        {back.showFooterRibbon && (
          <div
            style={{
              backgroundColor: colors.footerBg,
              color: colors.footerText,
            }}
            className="h-[24px] shrink-0 flex items-center justify-center px-3 text-[8.5px] font-medium tracking-[0.04em]"
          >
            <span className="truncate">{back.footerRibbonText}</span>
          </div>
        )}
      </div>
    );
  };

  return (
    <div
      ref={(node) => {
        containerRef.current = node;
        if (typeof cardRef === 'function') cardRef(node);
        else if (cardRef && 'current' in cardRef) {
          (cardRef as React.MutableRefObject<HTMLDivElement | null>).current = node;
        }
      }}
      onClick={() => {
        if (interactive) {
          onSelectElement?.(null);
          setEditingTextId(null);
        }
      }}
      onDragOver={(e) => {
        if (!interactive) return;
        e.preventDefault();
      }}
      onDrop={handlePhotoDrop}
      style={{
        width: dims.width,
        height: dims.height,
        borderRadius: `${design.cornerRadius}px`,
        ...buildBackgroundStyle(activeBg),
        fontFamily: "'DM Sans', 'Plus Jakarta Sans', sans-serif",
      }}
      className="relative overflow-hidden select-none shadow-[0_14px_34px_rgba(15,23,42,0.16)] border border-slate-300/70 shrink-0"
    >
      {/* Optional Background Image */}
      {activeBg.type === 'image' && activeBg.imageSrc && (
        <img
          src={activeBg.imageSrc}
          alt="Card background"
          referrerPolicy="no-referrer"
          style={{ opacity: activeBg.imageOpacity }}
          className="absolute inset-0 w-full h-full object-cover pointer-events-none select-none"
        />
      )}

      {/* Security Pattern Overlay */}
      <SecurityPatternOverlay
        pattern={activeBg.pattern}
        opacity={activeBg.patternOpacity}
        color={activeBg.patternColor}
        width={dims.width}
        height={dims.height}
      />

      {/* Main Card Content */}
      {side === 'front' ? renderFrontContent() : renderBackContent()}

      {/* Custom Freeform Text Layers */}
      {renderCustomTextLayers()}

      {/* Optional Studio Safe-Zone & Center Guides (hidden in exports) */}
      {showGuides && (
        <div className="absolute inset-0 pointer-events-none z-30">
          <div
            style={{
              inset: '12px',
              borderRadius: `${Math.max(4, design.cornerRadius - 6)}px`,
            }}
            className="absolute border border-dashed border-sky-500/60"
          />
          <div className="absolute left-1/2 top-0 bottom-0 w-px bg-sky-500/20" />
          <div className="absolute top-1/2 left-0 right-0 h-px bg-sky-500/20" />
        </div>
      )}
    </div>
  );
}
