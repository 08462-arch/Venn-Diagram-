export type FontFamilyOption =
  | 'Plus Jakarta Sans'
  | 'Bricolage Grotesque'
  | 'DM Sans'
  | 'Patrick Hand'
  | 'Caveat'
  | 'Kalam'
  | 'Fraunces';

export type ObjectType =
  | 'venn-circle'
  | 'text'
  | 'sticker'
  | 'shape'
  | 'arrow'
  | 'image';

export interface BaseCanvasObject {
  id: string;
  type: ObjectType;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  zIndex: number;
  locked: boolean;
  opacity: number; // 0 to 1
}

export interface VennCircleObject extends BaseCanvasObject {
  type: 'venn-circle';
  label: string;
  subtitle?: string;
  role: 'left' | 'right' | 'extra';
  fillColor: string;
  fillOpacity: number; // 0 to 1
  strokeColor: string;
  strokeWidth: number;
  strokeStyle: 'solid' | 'dashed';
  labelColor: string;
}

export interface TextObject extends BaseCanvasObject {
  type: 'text';
  text: string;
  fontFamily: FontFamilyOption;
  fontSize: number;
  color: string;
  align: 'left' | 'center' | 'right';
  bold: boolean;
  italic: boolean;
  underline: boolean;
  backgroundColor: string; // 'transparent' or hex
  backgroundOpacity: number;
  borderColor: string;
  borderRadius: number;
  padding: number;
  sectionTag?: 'subject-a' | 'both' | 'subject-b' | 'general';
}

export interface StickerObject extends BaseCanvasObject {
  type: 'sticker';
  stickerId: string;
  label: string;
  emoji?: string;
  svgPath?: string;
  svgColor?: string;
}

export type ShapeKind =
  | 'circle'
  | 'square'
  | 'rectangle'
  | 'triangle'
  | 'star'
  | 'heart'
  | 'speech-bubble'
  | 'line'
  | 'dotted-line'
  | 'frame'
  | 'ribbon';

export interface ShapeObject extends BaseCanvasObject {
  type: 'shape';
  shapeKind: ShapeKind;
  fillColor: string;
  fillOpacity: number;
  strokeColor: string;
  strokeWidth: number;
  text?: string;
  textColor?: string;
}

export type ArrowKind =
  | 'straight'
  | 'curved'
  | 'double-headed'
  | 'connector'
  | 'dotted';

export interface ArrowObject extends BaseCanvasObject {
  type: 'arrow';
  arrowKind: ArrowKind;
  color: string;
  strokeWidth: number;
  flipX?: boolean;
  flipY?: boolean;
  curveAmount?: number; // -60 to 60 for curved arrow
}

export type CropPreset = 'none' | 'square' | 'circle' | 'rounded' | 'landscape';

export interface ImageObject extends BaseCanvasObject {
  type: 'image';
  src: string;
  alt: string;
  isGif: boolean;
  borderColor: string;
  borderWidth: number;
  borderRadius: number;
  shadow: boolean;
  cropPreset: CropPreset;
  objectPositionX: number; // 0 to 100 (%)
  objectPositionY: number; // 0 to 100 (%)
  zoomScale: number; // 1 to 2.5
}

export type CanvasObject =
  | VennCircleObject
  | TextObject
  | StickerObject
  | ShapeObject
  | ArrowObject
  | ImageObject;

export type BackgroundPattern =
  | 'none'
  | 'dots'
  | 'grid'
  | 'stripes'
  | 'notebook'
  | 'snowflakes'
  | 'stars';

export interface PageBackground {
  kind: 'solid' | 'gradient' | 'image';
  color: string;
  gradientCss?: string;
  pattern: BackgroundPattern;
  imageUrl?: string;
  imageOverlayOpacity: number; // readability tint 0 to 0.85
}

export interface SummarySection {
  visible: boolean;
  title: string;
  text: string;
  height: number; // px in canvas coordinates (e.g. 120 - 260)
  backgroundColor: string;
  borderColor: string;
  textColor: string;
  fontSize: number;
  fontFamily: FontFamilyOption;
}

export interface VennPage {
  id: string;
  name: string;
  topicTitle: string;
  subjectA: string;
  subjectB: string;
  overlapLabel: string;
  showOverlapLabel: boolean;
  groupName: string;
  studentNames: string;
  background: PageBackground;
  objects: CanvasObject[];
  summary: SummarySection;
}

export interface VennProject {
  id: string;
  title: string;
  workspaceAccent: 'christmas' | 'forest' | 'berry' | 'slate';
  createdAt: string;
  updatedAt: string;
  pages: VennPage[];
}

export interface VocabItem {
  id: string;
  phrase: string;
  category: 'similarity' | 'difference';
  thaiMeaning: string;
  example: string;
  isCustom?: boolean;
}

export interface GrammarPattern {
  id: string;
  category: 'similarity' | 'difference';
  pattern: string;
  thaiHint: string;
  example: string;
}

export type ToolTab =
  | 'properties'
  | 'text'
  | 'stickers'
  | 'shapes'
  | 'arrows'
  | 'media'
  | 'background'
  | 'venn'
  | 'wordbank';
