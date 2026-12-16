import { toJpeg, toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';
import { CARD_DIMENSIONS, CardDesign, PrintSettings } from '../types/card';

function triggerDownload(dataUrl: string, filename: string) {
  const link = document.createElement('a');
  link.download = filename;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function sanitizeFilename(name: string): string {
  return (name || 'card-design')
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'card-design';
}

export async function exportCardAsImage(
  node: HTMLElement,
  format: 'png' | 'jpg',
  filenameBase: string,
  pixelRatio = 4
): Promise<void> {
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }
  const safeName = sanitizeFilename(filenameBase);
  if (format === 'png') {
    const dataUrl = await toPng(node, {
      pixelRatio,
      cacheBust: true,
    });
    triggerDownload(dataUrl, `${safeName}.png`);
  } else {
    const dataUrl = await toJpeg(node, {
      pixelRatio,
      quality: 0.96,
      backgroundColor: '#ffffff',
      cacheBust: true,
    });
    triggerDownload(dataUrl, `${safeName}.jpg`);
  }
}

export async function exportCombinedFrontBackImage(
  frontNode: HTMLElement,
  backNode: HTMLElement,
  design: CardDesign,
  format: 'png' | 'jpg'
): Promise<void> {
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }
  const scale = 3;
  const [frontUrl, backUrl] = await Promise.all([
    toPng(frontNode, { pixelRatio: scale, cacheBust: true }),
    toPng(backNode, { pixelRatio: scale, cacheBust: true }),
  ]);

  const loadImg = (src: string) =>
    new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    });

  const [fImg, bImg] = await Promise.all([loadImg(frontUrl), loadImg(backUrl)]);
  const pad = 48;
  const gap = 48;
  const canvas = document.createElement('canvas');
  canvas.width = fImg.width + bImg.width + pad * 2 + gap;
  canvas.height = Math.max(fImg.height, bImg.height) + pad * 2;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(fImg, pad, pad);
  ctx.drawImage(bImg, pad + fImg.width + gap, pad);

  const mime = format === 'png' ? 'image/png' : 'image/jpeg';
  const outUrl = canvas.toDataURL(mime, 0.95);
  triggerDownload(outUrl, `${sanitizeFilename(design.name)}-front-back.${format}`);
}

export async function exportSingleCardPdf(
  frontNode: HTMLElement,
  backNode: HTMLElement,
  design: CardDesign,
  includeBleed = false
): Promise<void> {
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }
  const dims = CARD_DIMENSIONS[design.orientation];
  const bleed = includeBleed ? 3 : 0;
  const pageW = dims.mmWidth + bleed * 2;
  const pageH = dims.mmHeight + bleed * 2;

  const [frontUrl, backUrl] = await Promise.all([
    toPng(frontNode, { pixelRatio: 4, cacheBust: true }),
    toPng(backNode, { pixelRatio: 4, cacheBust: true }),
  ]);

  const pdf = new jsPDF({
    orientation: design.orientation === 'portrait' ? 'portrait' : 'landscape',
    unit: 'mm',
    format: [pageW, pageH],
  });

  pdf.addImage(frontUrl, 'PNG', bleed, bleed, dims.mmWidth, dims.mmHeight, undefined, 'FAST');
  if (includeBleed) {
    drawCropMarks(pdf, bleed, bleed, dims.mmWidth, dims.mmHeight, 2.5);
  }

  pdf.addPage([pageW, pageH], design.orientation === 'portrait' ? 'portrait' : 'landscape');
  pdf.addImage(backUrl, 'PNG', bleed, bleed, dims.mmWidth, dims.mmHeight, undefined, 'FAST');
  if (includeBleed) {
    drawCropMarks(pdf, bleed, bleed, dims.mmWidth, dims.mmHeight, 2.5);
  }

  pdf.save(`${sanitizeFilename(design.name)}-card.pdf`);
}

function drawCropMarks(
  pdf: jsPDF,
  x: number,
  y: number,
  w: number,
  h: number,
  markLen = 3
) {
  pdf.setDrawColor(100, 116, 139);
  pdf.setLineWidth(0.18);
  const offset = 1;

  // Top-left
  pdf.line(x - offset - markLen, y, x - offset, y);
  pdf.line(x, y - offset - markLen, x, y - offset);
  // Top-right
  pdf.line(x + w + offset, y, x + w + offset + markLen, y);
  pdf.line(x + w, y - offset - markLen, x + w, y - offset);
  // Bottom-left
  pdf.line(x - offset - markLen, y + h, x - offset, y + h);
  pdf.line(x, y + h + offset, x, y + h + offset + markLen);
  // Bottom-right
  pdf.line(x + w + offset, y + h, x + w + offset + markLen, y + h);
  pdf.line(x + w, y + h + offset, x + w, y + h + offset + markLen);
}

export async function exportPrintSheetPdf(
  frontNode: HTMLElement,
  backNode: HTMLElement,
  design: CardDesign,
  settings: PrintSettings
): Promise<void> {
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }
  const dims = CARD_DIMENSIONS[design.orientation];
  const paper = settings.paperSize === 'a4' ? { w: 210, h: 297 } : { w: 215.9, h: 279.4 };

  const [frontUrl, backUrl] = await Promise.all([
    toPng(frontNode, { pixelRatio: 4, cacheBust: true }),
    toPng(backNode, { pixelRatio: 4, cacheBust: true }),
  ]);

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: settings.paperSize,
  });

  // Header metadata on print sheet
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(9);
  pdf.setTextColor(30, 41, 59);
  pdf.text(`${design.name} — Print-Ready Sheet`, 14, 14);
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(7.5);
  pdf.setTextColor(100, 116, 139);
  pdf.text(
    `CR80 Standard (${dims.mmWidth.toFixed(2)} x ${dims.mmHeight.toFixed(2)} mm) · Print at 100% Actual Size`,
    14,
    18.5
  );

  const pairCount =
    settings.layoutMode === 'pair' ? 1 : settings.layoutMode === 'grid-4' ? 2 : 3;
  const gapX = settings.cardGapMm;
  const gapY = settings.cardGapMm + 4;

  const totalPairWidth = dims.mmWidth * 2 + gapX;
  const startX = (paper.w - totalPairWidth) / 2;
  const totalHeight = pairCount * dims.mmHeight + (pairCount - 1) * gapY;
  const startY = Math.max(26, (paper.h - totalHeight) / 2);

  for (let row = 0; row < pairCount; row++) {
    const y = startY + row * (dims.mmHeight + gapY);
    if (y + dims.mmHeight > paper.h - 12) break;

    const frontX = startX;
    const backX = startX + dims.mmWidth + gapX;

    // Subtle bleed tint if enabled
    if (settings.includeBleed) {
      pdf.setFillColor(241, 245, 249);
      pdf.rect(frontX - 2, y - 2, dims.mmWidth + 4, dims.mmHeight + 4, 'F');
      pdf.rect(backX - 2, y - 2, dims.mmWidth + 4, dims.mmHeight + 4, 'F');
    }

    pdf.addImage(frontUrl, 'PNG', frontX, y, dims.mmWidth, dims.mmHeight, undefined, 'FAST');
    pdf.addImage(backUrl, 'PNG', backX, y, dims.mmWidth, dims.mmHeight, undefined, 'FAST');

    if (settings.showCropMarks) {
      drawCropMarks(pdf, frontX, y, dims.mmWidth, dims.mmHeight, 3.5);
      drawCropMarks(pdf, backX, y, dims.mmWidth, dims.mmHeight, 3.5);
    }

    if (settings.showFoldLine && gapX <= 4) {
      const midX = frontX + dims.mmWidth + gapX / 2;
      pdf.setDrawColor(148, 163, 184);
      pdf.setLineWidth(0.2);
      pdf.setLineDashPattern([1.5, 1.5], 0);
      pdf.line(midX, y - 4, midX, y + dims.mmHeight + 4);
      pdf.setLineDashPattern([], 0);
    }

    pdf.setFontSize(6.5);
    pdf.setTextColor(148, 163, 184);
    pdf.text('FRONT', frontX + dims.mmWidth / 2, y - 2.5, { align: 'center' });
    pdf.text('BACK', backX + dims.mmWidth / 2, y - 2.5, { align: 'center' });
  }

  pdf.save(`${sanitizeFilename(design.name)}-print-sheet-${settings.paperSize}.pdf`);
}
