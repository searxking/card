export type CardOrientation = 'portrait' | 'landscape';

export type TemplateId =
  | 'e-driving-license'
  | 'corporate-id'
  | 'student-pass'
  | 'vip-membership'
  | 'blank-custom';

export type MetaIconType =
  | 'calendar'
  | 'id'
  | 'user'
  | 'map'
  | 'phone'
  | 'mail'
  | 'building'
  | 'shield'
  | 'none';

export type VehicleIconType =
  | 'bike'
  | 'car'
  | 'ltv'
  | 'htv'
  | 'psv'
  | 'tractor'
  | 'rikshaw'
  | 'machinery';

export interface PhotoConfig {
  src: string | null;
  shape: 'circle' | 'rounded' | 'square';
  x: number;
  y: number;
  width: number;
  height: number;
  zoom: number;
  panX: number;
  panY: number;
  borderWidth: number;
  borderColor: string;
}

export interface CustomTextLayer {
  id: string;
  side: 'front' | 'back';
  text: string;
  x: number;
  y: number;
  fontSize: number;
  fontWeight: '400' | '500' | '600' | '700';
  color: string;
  align: 'left' | 'center' | 'right';
  uppercase: boolean;
  letterSpacing: number;
}

export interface MetaFieldItem {
  id: string;
  label: string;
  value: string;
  icon: MetaIconType;
}

export interface VehicleCategoryItem {
  id: string;
  label: string;
  iconType: VehicleIconType;
  enabled: boolean;
}

export type PatternType = 'guilloche-map' | 'grid' | 'waves' | 'dots' | 'none';

export interface CardBackground {
  type: 'solid' | 'gradient' | 'image';
  color: string;
  gradientEnd: string;
  gradientAngle: number;
  imageSrc: string | null;
  imageOpacity: number;
  pattern: PatternType;
  patternOpacity: number;
  patternColor: string;
}

export interface CardColors {
  headerText: string;
  subHeaderText: string;
  primaryText: string;
  mutedText: string;
  accent: string;
  footerBg: string;
  footerText: string;
}

export interface CardDesign {
  id: string;
  name: string;
  templateId: TemplateId;
  orientation: CardOrientation;
  cornerRadius: number;
  updatedAt: number;
  front: {
    showHeader: boolean;
    headerBannerBg: string | null;
    title: string;
    subtitle: string;
    leftEmblem: 'crest-green' | 'crest-shield' | 'crest-corp' | 'custom' | 'none';
    leftEmblemCustomSrc: string | null;
    rightEmblem: 'badge-police' | 'badge-verified' | 'badge-star' | 'custom' | 'none';
    rightEmblemCustomSrc: string | null;
    photo: PhotoConfig;
    showPhoto: boolean;
    cardNumber: string;
    fullName: string;
    secondaryLine: string;
    metaFields: MetaFieldItem[];
    addressLabel: string;
    addressValue: string;
    showAddress: boolean;
    showEntitlements: boolean;
    entitlements: VehicleCategoryItem[];
    showQr: boolean;
    qrValue: string;
    showSignature: boolean;
    signatureSrc: string | null;
    signatureLabel: string;
    showFooterRibbon: boolean;
    footerRibbonText: string;
  };
  back: {
    backgroundSameAsFront: boolean;
    background: CardBackground;
    showMagStripe: boolean;
    magStripeColor: string;
    headerTitle: string;
    headerSubtitle: string;
    infoBlocks: { id: string; label: string; value: string }[];
    termsTitle: string;
    termsText: string;
    showQr: boolean;
    qrValue: string;
    showBarcode: boolean;
    barcodeValue: string;
    showFooterRibbon: boolean;
    footerRibbonText: string;
  };
  background: CardBackground;
  colors: CardColors;
  customTexts: CustomTextLayer[];
}

export interface PrintSettings {
  paperSize: 'a4' | 'letter';
  layoutMode: 'pair' | 'grid-4' | 'grid-8';
  includeBleed: boolean;
  showCropMarks: boolean;
  showFoldLine: boolean;
  mirrorBack: boolean;
  cardGapMm: number;
}

// Logical pixel dimensions at 6px per mm (CR80 = 53.98mm x 85.60mm)
export const CARD_DIMENSIONS: Record<CardOrientation, { width: number; height: number; mmWidth: number; mmHeight: number }> = {
  portrait: { width: 324, height: 514, mmWidth: 53.98, mmHeight: 85.6 },
  landscape: { width: 514, height: 324, mmWidth: 85.6, mmHeight: 53.98 },
};
