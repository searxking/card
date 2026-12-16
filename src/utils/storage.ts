import { CardDesign } from '../types/card';

const SAVED_PROJECTS_KEY = 'cardforge_saved_projects_v1';
const ACTIVE_DRAFT_KEY = 'cardforge_active_draft_v1';

export function loadSavedProjects(): CardDesign[] {
  try {
    const raw = localStorage.getItem(SAVED_PROJECTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function persistSavedProjects(projects: CardDesign[]): boolean {
  try {
    localStorage.setItem(SAVED_PROJECTS_KEY, JSON.stringify(projects));
    return true;
  } catch {
    return false;
  }
}

export function loadActiveDraft(): CardDesign | null {
  try {
    const raw = localStorage.getItem(ACTIVE_DRAFT_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as CardDesign;
  } catch {
    return null;
  }
}

export function saveActiveDraft(design: CardDesign): void {
  try {
    localStorage.setItem(ACTIVE_DRAFT_KEY, JSON.stringify(design));
  } catch {
    // Ignore quota errors on auto-draft
  }
}

/**
 * Reads an uploaded image file and optimizes dimensions so it stays crisp for 300-DPI export
 * while remaining compact enough for localStorage saved projects.
 */
export function readImageFileAsDataUrl(file: File, maxDimension = 1200): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.onload = () => {
      const result = reader.result as string;
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
        const targetW = Math.max(1, Math.round(img.width * scale));
        const targetH = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(result);
          return;
        }
        ctx.drawImage(img, 0, 0, targetW, targetH);
        // Preserve transparency for PNG/WebP/SVG
        const keepPng = file.type === 'image/png' || file.type === 'image/webp' || file.type === 'image/svg+xml';
        resolve(canvas.toDataURL(keepPng ? 'image/png' : 'image/jpeg', 0.92));
      };
      img.onerror = () => resolve(result);
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
}
