import React, { useRef, useState } from 'react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Bold,
  BookOpen,
  Circle,
  Copy,
  FlipHorizontal,
  FlipVertical,
  Image as ImageIcon,
  Italic,
  Lock,
  Palette,
  RotateCcw,
  Search,
  Shapes,
  SlidersHorizontal,
  Smile,
  Trash2,
  Type,
  Underline,
  Unlock,
  Upload,
  X,
} from 'lucide-react';
import { BACKGROUND_PRESETS, PATTERN_OPTIONS } from '../data/backgrounds';
import {
  STICKER_CATEGORIES,
  STICKER_LIBRARY,
  StickerCategory,
} from '../data/stickers';
import {
  ArrowKind,
  ArrowObject,
  BackgroundPattern,
  CanvasObject,
  CropPreset,
  FontFamilyOption,
  ImageObject,
  PageBackground,
  ShapeKind,
  ShapeObject,
  SummarySection,
  TextObject,
  ToolTab,
  VennCircleObject,
  VennPage,
  VocabItem,
} from '../types/vennify';
import { WordBankPanel } from './WordBankPanel';

const FONT_OPTIONS: { id: FontFamilyOption; label: string; styleLabel: string }[] = [
  { id: 'Plus Jakarta Sans', label: 'Plus Jakarta Sans', styleLabel: 'Clean' },
  { id: 'Bricolage Grotesque', label: 'Bricolage Grotesque', styleLabel: 'Modern' },
  { id: 'DM Sans', label: 'DM Sans', styleLabel: 'Simple' },
  { id: 'Patrick Hand', label: 'Patrick Hand', styleLabel: 'Handwriting' },
  { id: 'Caveat', label: 'Caveat', styleLabel: 'Marker Script' },
  { id: 'Kalam', label: 'Kalam', styleLabel: 'Pen Notes' },
  { id: 'Fraunces', label: 'Fraunces', styleLabel: 'Book Serif' },
];

const COLOR_SWATCHES = [
  '#164232',
  '#1E5631',
  '#B92B27',
  '#C9942D',
  '#17261E',
  '#FFFFFF',
  '#FEF7E6',
  '#2563EB',
  '#7C3AED',
  '#0F766E',
];

interface WikimediaResult {
  pageid: number;
  title: string;
  thumbUrl: string;
}

interface RightToolbarProps {
  activeTab: ToolTab;
  onChangeTab: (tab: ToolTab) => void;
  page: VennPage;
  selectedObjects: CanvasObject[];
  customVocab: VocabItem[];
  mobileSheetOpen: boolean;
  onSetMobileSheetOpen: (open: boolean) => void;
  onUpdateObject: (id: string, patch: Partial<CanvasObject>) => void;
  onAddText: (preset: 'subject-a' | 'both' | 'subject-b' | 'heading' | 'handwriting') => void;
  onAddSticker: (sticker: { id: string; label: string; emoji?: string }) => void;
  onAddShape: (kind: ShapeKind) => void;
  onAddArrow: (kind: ArrowKind, color?: string) => void;
  onAddImage: (src: string, alt: string, isGif: boolean) => void;
  onAddVennCircle: () => void;
  onResetVennCircles: () => void;
  onToggleOverlapLabel: () => void;
  onUpdateOverlapLabel: (label: string) => void;
  onUpdateBackground: (patch: Partial<PageBackground>) => void;
  onUpdateSummary: (patch: Partial<SummarySection>) => void;
  onBringForward: () => void;
  onSendBackward: () => void;
  onDuplicateSelected: () => void;
  onDeleteSelected: () => void;
  onToggleLockSelected: () => void;
  onAddCustomVocab: (item: VocabItem) => void;
  onDeleteCustomVocab: (id: string) => void;
  onInsertPhraseToCanvas: (phrase: string, category: 'similarity' | 'difference') => void;
  onInsertPhraseToSummary: (phrase: string) => void;
}

export const RightToolbar: React.FC<RightToolbarProps> = ({
  activeTab,
  onChangeTab,
  page,
  selectedObjects,
  customVocab,
  mobileSheetOpen,
  onSetMobileSheetOpen,
  onUpdateObject,
  onAddText,
  onAddSticker,
  onAddShape,
  onAddArrow,
  onAddImage,
  onAddVennCircle,
  onResetVennCircles,
  onToggleOverlapLabel,
  onUpdateOverlapLabel,
  onUpdateBackground,
  onUpdateSummary,
  onBringForward,
  onSendBackward,
  onDuplicateSelected,
  onDeleteSelected,
  onToggleLockSelected,
  onAddCustomVocab,
  onDeleteCustomVocab,
  onInsertPhraseToCanvas,
  onInsertPhraseToSummary,
}) => {
  const [stickerCat, setStickerCat] = useState<StickerCategory>('Christmas');
  const [stickerSearch, setStickerSearch] = useState('');
  const [arrowColor, setArrowColor] = useState('#164232');
  const [mediaUrlInput, setMediaUrlInput] = useState('');
  const [mediaError, setMediaError] = useState('');
  const [bgUploadError, setBgUploadError] = useState('');

  // Wikimedia Commons public real image search
  const [wikiQuery, setWikiQuery] = useState('');
  const [wikiResults, setWikiResults] = useState<WikimediaResult[]>([]);
  const [wikiLoading, setWikiLoading] = useState(false);
  const [wikiError, setWikiError] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);
  const bgFileInputRef = useRef<HTMLInputElement>(null);

  const primaryObj = selectedObjects.length === 1 ? selectedObjects[0] : null;
  const vennCircles = page.objects.filter(
    (o): o is VennCircleObject => o.type === 'venn-circle'
  );

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setMediaError('');
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setMediaError('Please select a valid image or GIF file.');
      return;
    }
    if (file.size > 4.5 * 1024 * 1024) {
      setMediaError('Image is larger than 4.5 MB. Please choose a smaller image.');
      return;
    }
    const isGif = file.type === 'image/gif' || file.name.toLowerCase().endsWith('.gif');
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onAddImage(reader.result, file.name, isGif);
      }
    };
    reader.onerror = () => setMediaError('Could not read the selected file.');
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleAddByUrl = (e: React.FormEvent) => {
    e.preventDefault();
    setMediaError('');
    const trimmed = mediaUrlInput.trim();
    if (!trimmed) {
      setMediaError('Please paste an image or GIF URL.');
      return;
    }
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
        setMediaError('Image URL must start with https:// or http://');
        return;
      }
      const isGif = parsed.pathname.toLowerCase().endsWith('.gif');
      onAddImage(parsed.toString(), 'Added image', isGif);
      setMediaUrlInput('');
    } catch {
      setMediaError('Please enter a valid URL.');
    }
  };

  const handleBgFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setBgUploadError('');
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setBgUploadError('Please choose an image file.');
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setBgUploadError('Background image must be under 4 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUpdateBackground({
          kind: 'image',
          imageUrl: reader.result,
          imageOverlayOpacity: 0.35,
        });
      }
    };
    reader.onerror = () => setBgUploadError('Could not read image.');
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleWikimediaSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = wikiQuery.trim();
    if (!q) return;
    setWikiLoading(true);
    setWikiError('');
    setWikiResults([]);
    try {
      const endpoint = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrsearch=${encodeURIComponent(
        q
      )}&gsrlimit=12&prop=imageinfo&iiprop=url|mime&iiurlwidth=320&format=json&origin=*`;
      const res = await fetch(endpoint);
      if (!res.ok) throw new Error('Search service returned an error.');
      const data = await res.json();
      const pagesObj = data?.query?.pages;
      if (!pagesObj) {
        setWikiError(`No public Wikimedia Commons images found for “${q}”.`);
        return;
      }
      const list: WikimediaResult[] = Object.values(pagesObj)
        .map((p: unknown) => {
          const item = p as {
            pageid: number;
            title: string;
            imageinfo?: Array<{ thumburl?: string; url?: string; mime?: string }>;
          };
          const info = item.imageinfo?.[0];
          const url = info?.thumburl || info?.url || '';
          const mime = info?.mime || '';
          if (!url || (!mime.startsWith('image/jpeg') && !mime.startsWith('image/png') && !mime.startsWith('image/gif') && !mime.startsWith('image/webp'))) {
            return null;
          }
          return {
            pageid: item.pageid,
            title: item.title.replace(/^File:/, ''),
            thumbUrl: url,
          };
        })
        .filter((x): x is WikimediaResult => x !== null);

      if (list.length === 0) {
        setWikiError(`No compatible PNG/JPG/GIF results found for “${q}”.`);
      } else {
        setWikiResults(list);
      }
    } catch {
      setWikiError(
        'Wikimedia Commons image search is unavailable offline. Use Device Upload or Image URL instead.'
      );
    } finally {
      setWikiLoading(false);
    }
  };

  const filteredStickers = STICKER_LIBRARY.filter((s) => {
    if (stickerSearch.trim()) {
      const q = stickerSearch.trim().toLowerCase();
      return (
        s.label.toLowerCase().includes(q) || s.category.toLowerCase().includes(q)
      );
    }
    return s.category === stickerCat;
  });

  const renderPropertiesTab = () => {
    if (selectedObjects.length > 1) {
      return (
        <div className="space-y-4">
          <div className="p-3 rounded-xl bg-white border border-[#164232]/15">
            <p className="text-xs font-bold text-[#164232]">
              {selectedObjects.length} Objects Selected
            </p>
            <p className="text-[11px] text-[#5C6F63] mt-0.5">
              Drag any selected item to move them together.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onDuplicateSelected}
              className="px-3 py-2 rounded-xl border border-[#164232]/15 bg-white text-xs font-semibold text-[#164232] hover:bg-[#F3EFE4] flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>Duplicate</span>
            </button>
            <button
              type="button"
              onClick={onDeleteSelected}
              className="px-3 py-2 rounded-xl border border-[#B92B27]/25 bg-white text-xs font-semibold text-[#B92B27] hover:bg-[#FDF2F2] flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete All</span>
            </button>
          </div>
        </div>
      );
    }

    if (!primaryObj) {
      return (
        <div className="space-y-4">
          <div className="p-3.5 rounded-xl bg-white border border-[#164232]/12">
            <h3 className="font-display text-sm font-bold text-[#164232]">
              Page &amp; Summary Settings
            </h3>
            <p className="text-[11px] text-[#5C6F63] mt-0.5">
              Tap any object on the canvas to style it, or customize your summary box
              below.
            </p>
          </div>

          <div className="space-y-3 p-3.5 rounded-xl bg-white border border-[#164232]/12">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#164232]">
                Summary Writing Box
              </span>
              <button
                type="button"
                onClick={() =>
                  onUpdateSummary({ visible: !page.summary.visible })
                }
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                  page.summary.visible
                    ? 'bg-[#164232] text-white'
                    : 'bg-[#EFECE3] text-[#4A5E52]'
                }`}
              >
                {page.summary.visible ? 'Visible' : 'Hidden'}
              </button>
            </div>

            {page.summary.visible && (
              <>
                <div>
                  <label className="block text-[11px] font-medium text-[#4A5E52] mb-1">
                    Summary Font
                  </label>
                  <select
                    value={page.summary.fontFamily}
                    onChange={(e) =>
                      onUpdateSummary({
                        fontFamily: e.target.value as FontFamilyOption,
                      })
                    }
                    className="w-full px-2.5 py-1.5 rounded-lg border border-[#164232]/15 text-xs bg-white"
                  >
                    {FONT_OPTIONS.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.label} ({f.styleLabel})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="flex items-center justify-between text-[11px] font-medium text-[#4A5E52] mb-1">
                    <span>Summary Font Size</span>
                    <span className="font-mono">{page.summary.fontSize}px</span>
                  </label>
                  <input
                    type="range"
                    min={12}
                    max={22}
                    value={page.summary.fontSize}
                    onChange={(e) =>
                      onUpdateSummary({ fontSize: Number(e.target.value) })
                    }
                    className="w-full accent-[#164232]"
                  />
                </div>

                <div>
                  <label className="flex items-center justify-between text-[11px] font-medium text-[#4A5E52] mb-1">
                    <span>Box Height</span>
                    <span className="font-mono">{page.summary.height}px</span>
                  </label>
                  <input
                    type="range"
                    min={110}
                    max={270}
                    value={page.summary.height}
                    onChange={(e) =>
                      onUpdateSummary({ height: Number(e.target.value) })
                    }
                    className="w-full accent-[#164232]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-medium text-[#4A5E52] mb-1">
                      Box Fill
                    </label>
                    <input
                      type="color"
                      value={page.summary.backgroundColor}
                      onChange={(e) =>
                        onUpdateSummary({ backgroundColor: e.target.value })
                      }
                      className="w-full h-8 rounded-lg border border-[#164232]/15 cursor-pointer"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-[#4A5E52] mb-1">
                      Border Color
                    </label>
                    <input
                      type="color"
                      value={page.summary.borderColor}
                      onChange={(e) =>
                        onUpdateSummary({ borderColor: e.target.value })
                      }
                      className="w-full h-8 rounded-lg border border-[#164232]/15 cursor-pointer"
                    />
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      );
    }

    // Selected Single Object Common Bar
    return (
      <div className="space-y-4">
        <div className="p-3 rounded-xl bg-white border border-[#164232]/15 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#164232] capitalize">
              Selected: {primaryObj.type.replace('-', ' ')}
            </span>
            <span className="text-[11px] font-mono text-[#5C6F63]">
              {Math.round(primaryObj.width)}×{Math.round(primaryObj.height)}
            </span>
          </div>

          <div className="grid grid-cols-5 gap-1.5">
            <button
              type="button"
              onClick={onBringForward}
              title="Bring Forward"
              className="p-2 rounded-lg border border-[#164232]/15 hover:bg-[#F3EFE4] flex items-center justify-center cursor-pointer"
            >
              <ArrowUp className="w-3.5 h-3.5 text-[#164232]" />
            </button>
            <button
              type="button"
              onClick={onSendBackward}
              title="Send Backward"
              className="p-2 rounded-lg border border-[#164232]/15 hover:bg-[#F3EFE4] flex items-center justify-center cursor-pointer"
            >
              <ArrowDown className="w-3.5 h-3.5 text-[#164232]" />
            </button>
            <button
              type="button"
              onClick={onDuplicateSelected}
              title="Duplicate"
              className="p-2 rounded-lg border border-[#164232]/15 hover:bg-[#F3EFE4] flex items-center justify-center cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5 text-[#164232]" />
            </button>
            <button
              type="button"
              onClick={onToggleLockSelected}
              title={primaryObj.locked ? 'Unlock' : 'Lock'}
              className={`p-2 rounded-lg border flex items-center justify-center cursor-pointer ${
                primaryObj.locked
                  ? 'border-[#C9942D] bg-[#FEF7E6] text-[#8A6112]'
                  : 'border-[#164232]/15 hover:bg-[#F3EFE4] text-[#164232]'
              }`}
            >
              {primaryObj.locked ? (
                <Lock className="w-3.5 h-3.5" />
              ) : (
                <Unlock className="w-3.5 h-3.5" />
              )}
            </button>
            <button
              type="button"
              onClick={onDeleteSelected}
              title="Delete"
              className="p-2 rounded-lg border border-[#B92B27]/25 hover:bg-[#FDF2F2] flex items-center justify-center cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5 text-[#B92B27]" />
            </button>
          </div>
        </div>

        {/* Specific Properties by Object Type */}
        {primaryObj.type === 'venn-circle' && (() => {
          const c = primaryObj as VennCircleObject;
          return (
            <div className="p-3.5 rounded-xl bg-white border border-[#164232]/15 space-y-3">
              <div>
                <label className="block text-[11px] font-semibold text-[#164232] mb-1">
                  Circle Title
                </label>
                <input
                  type="text"
                  value={c.label}
                  onChange={(e) =>
                    onUpdateObject(c.id, { label: e.target.value })
                  }
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[#164232]/20 text-xs"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[10px] font-medium text-[#4A5E52] mb-1">
                    Outline
                  </label>
                  <input
                    type="color"
                    value={c.strokeColor}
                    onChange={(e) =>
                      onUpdateObject(c.id, {
                        strokeColor: e.target.value,
                        labelColor: e.target.value,
                      })
                    }
                    className="w-full h-8 rounded-lg border border-[#164232]/15 cursor-pointer"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-medium text-[#4A5E52] mb-1">
                    Fill Tint
                  </label>
                  <input
                    type="color"
                    value={c.fillColor}
                    onChange={(e) =>
                      onUpdateObject(c.id, { fillColor: e.target.value })
                    }
                    className="w-full h-8 rounded-lg border border-[#164232]/15 cursor-pointer"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-medium text-[#4A5E52] mb-1">
                    Title Color
                  </label>
                  <input
                    type="color"
                    value={c.labelColor}
                    onChange={(e) =>
                      onUpdateObject(c.id, { labelColor: e.target.value })
                    }
                    className="w-full h-8 rounded-lg border border-[#164232]/15 cursor-pointer"
                  />
                </div>
              </div>

              <div>
                <label className="flex justify-between text-[11px] font-medium text-[#4A5E52] mb-1">
                  <span>Fill Transparency</span>
                  <span className="font-mono">
                    {Math.round(c.fillOpacity * 100)}%
                  </span>
                </label>
                <input
                  type="range"
                  min={0}
                  max={0.6}
                  step={0.02}
                  value={c.fillOpacity}
                  onChange={(e) =>
                    onUpdateObject(c.id, { fillOpacity: Number(e.target.value) })
                  }
                  className="w-full accent-[#164232]"
                />
              </div>

              <div>
                <label className="flex justify-between text-[11px] font-medium text-[#4A5E52] mb-1">
                  <span>Border Thickness</span>
                  <span className="font-mono">{c.strokeWidth}px</span>
                </label>
                <input
                  type="range"
                  min={1}
                  max={12}
                  value={c.strokeWidth}
                  onChange={(e) =>
                    onUpdateObject(c.id, { strokeWidth: Number(e.target.value) })
                  }
                  className="w-full accent-[#164232]"
                />
              </div>

              <div>
                <label className="flex justify-between text-[11px] font-medium text-[#4A5E52] mb-1">
                  <span>Circle Size</span>
                  <span className="font-mono">{Math.round(c.width)}px</span>
                </label>
                <input
                  type="range"
                  min={180}
                  max={620}
                  value={c.width}
                  onChange={(e) => {
                    const size = Number(e.target.value);
                    onUpdateObject(c.id, { width: size, height: size });
                  }}
                  className="w-full accent-[#164232]"
                />
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    onUpdateObject(c.id, { strokeStyle: 'solid' })
                  }
                  className={`flex-1 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                    c.strokeStyle === 'solid'
                      ? 'bg-[#164232] text-white border-[#164232]'
                      : 'bg-white text-[#4A5E52] border-[#164232]/20'
                  }`}
                >
                  Solid Line
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateObject(c.id, { strokeStyle: 'dashed' })
                  }
                  className={`flex-1 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                    c.strokeStyle === 'dashed'
                      ? 'bg-[#164232] text-white border-[#164232]'
                      : 'bg-white text-[#4A5E52] border-[#164232]/20'
                  }`}
                >
                  Dashed Line
                </button>
              </div>
            </div>
          );
        })()}

        {primaryObj.type === 'text' && (() => {
          const t = primaryObj as TextObject;
          return (
            <div className="p-3.5 rounded-xl bg-white border border-[#164232]/15 space-y-3">
              <div>
                <label className="block text-[11px] font-semibold text-[#164232] mb-1">
                  Font Family
                </label>
                <select
                  value={t.fontFamily}
                  onChange={(e) =>
                    onUpdateObject(t.id, {
                      fontFamily: e.target.value as FontFamilyOption,
                    })
                  }
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[#164232]/20 text-xs bg-white"
                >
                  {FONT_OPTIONS.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.label} · {f.styleLabel}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="flex justify-between text-[11px] font-medium text-[#4A5E52] mb-1">
                  <span>Font Size</span>
                  <span className="font-mono">{t.fontSize}px</span>
                </label>
                <input
                  type="range"
                  min={11}
                  max={48}
                  value={t.fontSize}
                  onChange={(e) =>
                    onUpdateObject(t.id, { fontSize: Number(e.target.value) })
                  }
                  className="w-full accent-[#164232]"
                />
              </div>

              {/* Bold / Italic / Underline / Align */}
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => onUpdateObject(t.id, { bold: !t.bold })}
                  className={`flex-1 py-1.5 rounded-lg border flex items-center justify-center cursor-pointer ${
                    t.bold
                      ? 'bg-[#164232] text-white border-[#164232]'
                      : 'bg-white text-[#17261E] border-[#164232]/15'
                  }`}
                >
                  <Bold className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onUpdateObject(t.id, { italic: !t.italic })}
                  className={`flex-1 py-1.5 rounded-lg border flex items-center justify-center cursor-pointer ${
                    t.italic
                      ? 'bg-[#164232] text-white border-[#164232]'
                      : 'bg-white text-[#17261E] border-[#164232]/15'
                  }`}
                >
                  <Italic className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateObject(t.id, { underline: !t.underline })
                  }
                  className={`flex-1 py-1.5 rounded-lg border flex items-center justify-center cursor-pointer ${
                    t.underline
                      ? 'bg-[#164232] text-white border-[#164232]'
                      : 'bg-white text-[#17261E] border-[#164232]/15'
                  }`}
                >
                  <Underline className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onUpdateObject(t.id, { align: 'left' })}
                  className={`flex-1 py-1.5 rounded-lg border flex items-center justify-center cursor-pointer ${
                    t.align === 'left'
                      ? 'bg-[#164232] text-white border-[#164232]'
                      : 'bg-white text-[#17261E] border-[#164232]/15'
                  }`}
                >
                  <AlignLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onUpdateObject(t.id, { align: 'center' })}
                  className={`flex-1 py-1.5 rounded-lg border flex items-center justify-center cursor-pointer ${
                    t.align === 'center'
                      ? 'bg-[#164232] text-white border-[#164232]'
                      : 'bg-white text-[#17261E] border-[#164232]/15'
                  }`}
                >
                  <AlignCenter className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onUpdateObject(t.id, { align: 'right' })}
                  className={`flex-1 py-1.5 rounded-lg border flex items-center justify-center cursor-pointer ${
                    t.align === 'right'
                      ? 'bg-[#164232] text-white border-[#164232]'
                      : 'bg-white text-[#17261E] border-[#164232]/15'
                  }`}
                >
                  <AlignRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[10px] font-medium text-[#4A5E52] mb-1">
                    Text Color
                  </label>
                  <input
                    type="color"
                    value={t.color}
                    onChange={(e) =>
                      onUpdateObject(t.id, { color: e.target.value })
                    }
                    className="w-full h-8 rounded-lg border border-[#164232]/15 cursor-pointer"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-medium text-[#4A5E52] mb-1">
                    Card Fill
                  </label>
                  <input
                    type="color"
                    value={
                      t.backgroundColor === 'transparent'
                        ? '#FFFFFF'
                        : t.backgroundColor
                    }
                    onChange={(e) =>
                      onUpdateObject(t.id, {
                        backgroundColor: e.target.value,
                        backgroundOpacity:
                          t.backgroundOpacity === 0 ? 0.9 : t.backgroundOpacity,
                      })
                    }
                    className="w-full h-8 rounded-lg border border-[#164232]/15 cursor-pointer"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-medium text-[#4A5E52] mb-1">
                    Border
                  </label>
                  <input
                    type="color"
                    value={
                      t.borderColor === 'transparent' ? '#164232' : t.borderColor
                    }
                    onChange={(e) =>
                      onUpdateObject(t.id, { borderColor: e.target.value })
                    }
                    className="w-full h-8 rounded-lg border border-[#164232]/15 cursor-pointer"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-[11px] font-medium text-[#4A5E52] mb-1">
                  <span>Background Opacity</span>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateObject(t.id, {
                        backgroundColor: 'transparent',
                        borderColor: 'transparent',
                        backgroundOpacity: 0,
                      })
                    }
                    className="text-[10px] text-[#B92B27] hover:underline cursor-pointer"
                  >
                    Clear Box
                  </button>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={t.backgroundOpacity}
                  onChange={(e) =>
                    onUpdateObject(t.id, {
                      backgroundColor:
                        t.backgroundColor === 'transparent'
                          ? '#FFFFFF'
                          : t.backgroundColor,
                      backgroundOpacity: Number(e.target.value),
                    })
                  }
                  className="w-full accent-[#164232]"
                />
              </div>
            </div>
          );
        })()}

        {primaryObj.type === 'shape' && (() => {
          const s = primaryObj as ShapeObject;
          return (
            <div className="p-3.5 rounded-xl bg-white border border-[#164232]/15 space-y-3">
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[10px] font-medium text-[#4A5E52] mb-1">
                    Fill
                  </label>
                  <input
                    type="color"
                    value={s.fillColor}
                    onChange={(e) =>
                      onUpdateObject(s.id, { fillColor: e.target.value })
                    }
                    className="w-full h-8 rounded-lg border border-[#164232]/15 cursor-pointer"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-medium text-[#4A5E52] mb-1">
                    Outline
                  </label>
                  <input
                    type="color"
                    value={s.strokeColor}
                    onChange={(e) =>
                      onUpdateObject(s.id, { strokeColor: e.target.value })
                    }
                    className="w-full h-8 rounded-lg border border-[#164232]/15 cursor-pointer"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-medium text-[#4A5E52] mb-1">
                    Label Color
                  </label>
                  <input
                    type="color"
                    value={s.textColor || '#17261E'}
                    onChange={(e) =>
                      onUpdateObject(s.id, { textColor: e.target.value })
                    }
                    className="w-full h-8 rounded-lg border border-[#164232]/15 cursor-pointer"
                  />
                </div>
              </div>

              <div>
                <label className="flex justify-between text-[11px] font-medium text-[#4A5E52] mb-1">
                  <span>Transparency</span>
                  <span className="font-mono">
                    {Math.round(s.fillOpacity * 100)}%
                  </span>
                </label>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={s.fillOpacity}
                  onChange={(e) =>
                    onUpdateObject(s.id, { fillOpacity: Number(e.target.value) })
                  }
                  className="w-full accent-[#164232]"
                />
              </div>

              <div>
                <label className="flex justify-between text-[11px] font-medium text-[#4A5E52] mb-1">
                  <span>Outline Thickness</span>
                  <span className="font-mono">{s.strokeWidth}px</span>
                </label>
                <input
                  type="range"
                  min={0}
                  max={10}
                  value={s.strokeWidth}
                  onChange={(e) =>
                    onUpdateObject(s.id, { strokeWidth: Number(e.target.value) })
                  }
                  className="w-full accent-[#164232]"
                />
              </div>
            </div>
          );
        })()}

        {primaryObj.type === 'arrow' && (() => {
          const a = primaryObj as ArrowObject;
          return (
            <div className="p-3.5 rounded-xl bg-white border border-[#164232]/15 space-y-3">
              <div>
                <label className="block text-[11px] font-medium text-[#4A5E52] mb-1">
                  Arrow Color
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={a.color}
                    onChange={(e) =>
                      onUpdateObject(a.id, { color: e.target.value })
                    }
                    className="w-12 h-8 rounded-lg border border-[#164232]/15 cursor-pointer"
                  />
                  <div className="flex flex-wrap gap-1">
                    {COLOR_SWATCHES.slice(0, 6).map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => onUpdateObject(a.id, { color: c })}
                        style={{ backgroundColor: c }}
                        className="w-6 h-6 rounded-full border border-black/15 cursor-pointer"
                      />
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label className="flex justify-between text-[11px] font-medium text-[#4A5E52] mb-1">
                  <span>Thickness</span>
                  <span className="font-mono">{a.strokeWidth}px</span>
                </label>
                <input
                  type="range"
                  min={2}
                  max={12}
                  value={a.strokeWidth}
                  onChange={(e) =>
                    onUpdateObject(a.id, { strokeWidth: Number(e.target.value) })
                  }
                  className="w-full accent-[#164232]"
                />
              </div>

              {a.arrowKind === 'curved' && (
                <div>
                  <label className="flex justify-between text-[11px] font-medium text-[#4A5E52] mb-1">
                    <span>Curve Bend</span>
                    <span className="font-mono">{a.curveAmount ?? -28}</span>
                  </label>
                  <input
                    type="range"
                    min={-55}
                    max={55}
                    value={a.curveAmount ?? -28}
                    onChange={(e) =>
                      onUpdateObject(a.id, {
                        curveAmount: Number(e.target.value),
                      })
                    }
                    className="w-full accent-[#164232]"
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onUpdateObject(a.id, { flipX: !a.flipX })}
                  className="py-1.5 rounded-lg border border-[#164232]/15 text-xs font-semibold text-[#164232] hover:bg-[#F3EFE4] flex items-center justify-center gap-1 cursor-pointer"
                >
                  <FlipHorizontal className="w-3.5 h-3.5" />
                  <span>Flip Direction</span>
                </button>
                <button
                  type="button"
                  onClick={() => onUpdateObject(a.id, { flipY: !a.flipY })}
                  className="py-1.5 rounded-lg border border-[#164232]/15 text-xs font-semibold text-[#164232] hover:bg-[#F3EFE4] flex items-center justify-center gap-1 cursor-pointer"
                >
                  <FlipVertical className="w-3.5 h-3.5" />
                  <span>Flip Curve</span>
                </button>
              </div>
            </div>
          );
        })()}

        {primaryObj.type === 'image' && (() => {
          const im = primaryObj as ImageObject;
          return (
            <div className="p-3.5 rounded-xl bg-white border border-[#164232]/15 space-y-3">
              <div className="text-xs font-bold text-[#164232]">
                Image Frame &amp; Crop
              </div>
              <div className="grid grid-cols-5 gap-1">
                {(
                  [
                    { id: 'none', label: 'Rect' },
                    { id: 'rounded', label: 'Round' },
                    { id: 'square', label: '1:1' },
                    { id: 'circle', label: 'Circle' },
                    { id: 'landscape', label: '16:9' },
                  ] as { id: CropPreset; label: string }[]
                ).map((cp) => (
                  <button
                    key={cp.id}
                    type="button"
                    onClick={() => {
                      const patch: Partial<ImageObject> = { cropPreset: cp.id };
                      if (cp.id === 'square' || cp.id === 'circle') {
                        const side = Math.min(im.width, im.height);
                        patch.width = side;
                        patch.height = side;
                      } else if (cp.id === 'landscape') {
                        patch.height = Math.round((im.width * 9) / 16);
                      }
                      onUpdateObject(im.id, patch);
                    }}
                    className={`py-1.5 rounded-lg text-[10px] font-semibold border cursor-pointer ${
                      im.cropPreset === cp.id
                        ? 'bg-[#164232] text-white border-[#164232]'
                        : 'bg-white text-[#4A5E52] border-[#164232]/15'
                    }`}
                  >
                    {cp.label}
                  </button>
                ))}
              </div>

              <div>
                <label className="flex justify-between text-[11px] font-medium text-[#4A5E52] mb-1">
                  <span>Crop Zoom</span>
                  <span className="font-mono">{im.zoomScale.toFixed(1)}x</span>
                </label>
                <input
                  type="range"
                  min={1}
                  max={2.4}
                  step={0.1}
                  value={im.zoomScale}
                  onChange={(e) =>
                    onUpdateObject(im.id, { zoomScale: Number(e.target.value) })
                  }
                  className="w-full accent-[#164232]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-medium text-[#4A5E52] mb-1">
                    Crop Pan X ({im.objectPositionX}%)
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={im.objectPositionX}
                    onChange={(e) =>
                      onUpdateObject(im.id, {
                        objectPositionX: Number(e.target.value),
                      })
                    }
                    className="w-full accent-[#164232]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-medium text-[#4A5E52] mb-1">
                    Crop Pan Y ({im.objectPositionY}%)
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={im.objectPositionY}
                    onChange={(e) =>
                      onUpdateObject(im.id, {
                        objectPositionY: Number(e.target.value),
                      })
                    }
                    className="w-full accent-[#164232]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 items-center">
                <div>
                  <label className="block text-[10px] font-medium text-[#4A5E52] mb-1">
                    Border Color
                  </label>
                  <input
                    type="color"
                    value={im.borderColor}
                    onChange={(e) =>
                      onUpdateObject(im.id, { borderColor: e.target.value })
                    }
                    className="w-full h-8 rounded-lg border border-[#164232]/15 cursor-pointer"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-medium text-[#4A5E52] mb-1">
                    Border Width ({im.borderWidth}px)
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={12}
                    value={im.borderWidth}
                    onChange={(e) =>
                      onUpdateObject(im.id, {
                        borderWidth: Number(e.target.value),
                      })
                    }
                    className="w-full accent-[#164232]"
                  />
                </div>
              </div>

              <label className="flex items-center justify-between text-xs font-medium text-[#164232] cursor-pointer">
                <span>Drop Shadow</span>
                <input
                  type="checkbox"
                  checked={im.shadow}
                  onChange={(e) =>
                    onUpdateObject(im.id, { shadow: e.target.checked })
                  }
                  className="accent-[#164232] w-4 h-4"
                />
              </label>
            </div>
          );
        })()}

        {/* Shared Opacity & Rotation */}
        <div className="p-3.5 rounded-xl bg-white border border-[#164232]/15 space-y-3">
          <div>
            <label className="flex justify-between text-[11px] font-medium text-[#4A5E52] mb-1">
              <span>Opacity</span>
              <span className="font-mono">
                {Math.round(primaryObj.opacity * 100)}%
              </span>
            </label>
            <input
              type="range"
              min={0.15}
              max={1}
              step={0.05}
              value={primaryObj.opacity}
              onChange={(e) =>
                onUpdateObject(primaryObj.id, {
                  opacity: Number(e.target.value),
                })
              }
              className="w-full accent-[#164232]"
            />
          </div>
          <div>
            <label className="flex justify-between text-[11px] font-medium text-[#4A5E52] mb-1">
              <span>Rotation</span>
              <span className="font-mono">{primaryObj.rotation}°</span>
            </label>
            <input
              type="range"
              min={-180}
              max={180}
              value={primaryObj.rotation}
              onChange={(e) =>
                onUpdateObject(primaryObj.id, {
                  rotation: Number(e.target.value),
                })
              }
              className="w-full accent-[#164232]"
            />
          </div>
        </div>
      </div>
    );
  };

  const renderDrawerBody = () => {
    switch (activeTab) {
      case 'properties':
        return renderPropertiesTab();

      case 'text':
        return (
          <div className="space-y-3">
            <h3 className="font-display text-sm font-bold text-[#164232]">
              Add Text to Venn Diagram
            </h3>
            <p className="text-[11px] text-[#4A5E52]">
              Click any style below to add an editable text box. Double-click text on
              the canvas to type.
            </p>
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => onAddText('subject-a')}
                className="w-full p-3 rounded-xl bg-white border border-[#164232]/25 text-left hover:border-[#164232] transition-colors cursor-pointer"
              >
                <div className="text-xs font-bold text-[#164232]">
                  + Subject A Point (Left)
                </div>
                <div className="text-[11px] text-[#5C6F63] mt-0.5">
                  Forest green border note card
                </div>
              </button>
              <button
                type="button"
                onClick={() => onAddText('both')}
                className="w-full p-3 rounded-xl bg-[#FEF9EC] border border-[#C9942D]/45 text-left hover:border-[#C9942D] transition-colors cursor-pointer"
              >
                <div className="text-xs font-bold text-[#70551B]">
                  + Similarity Point (Center)
                </div>
                <div className="text-[11px] text-[#70551B]/80 mt-0.5">
                  Warm gold card for shared traits
                </div>
              </button>
              <button
                type="button"
                onClick={() => onAddText('subject-b')}
                className="w-full p-3 rounded-xl bg-white border border-[#B92B27]/30 text-left hover:border-[#B92B27] transition-colors cursor-pointer"
              >
                <div className="text-xs font-bold text-[#B92B27]">
                  + Subject B Point (Right)
                </div>
                <div className="text-[11px] text-[#5C6F63] mt-0.5">
                  Warm red border note card
                </div>
              </button>
              <button
                type="button"
                onClick={() => onAddText('heading')}
                className="w-full p-3 rounded-xl bg-white border border-[#164232]/15 text-left hover:bg-[#F3EFE4] transition-colors cursor-pointer"
              >
                <div className="font-display text-sm font-bold text-[#164232]">
                  + Add Big Heading
                </div>
                <div className="text-[11px] text-[#5C6F63]">
                  Clean transparent display text
                </div>
              </button>
              <button
                type="button"
                onClick={() => onAddText('handwriting')}
                className="w-full p-3 rounded-xl bg-white border border-[#164232]/15 text-left hover:bg-[#F3EFE4] transition-colors cursor-pointer"
              >
                <div
                  className="text-base text-[#164232]"
                  style={{ fontFamily: "'Patrick Hand', cursive" }}
                >
                  + Add Handwriting Note
                </div>
                <div className="text-[11px] text-[#5C6F63]">
                  Notebook pen handwriting style
                </div>
              </button>
            </div>
          </div>
        );

      case 'stickers':
        return (
          <div className="space-y-3">
            <h3 className="font-display text-sm font-bold text-[#164232]">
              Sticker Library
            </h3>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#5C6F63] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={stickerSearch}
                onChange={(e) => setStickerSearch(e.target.value)}
                placeholder="Search stickers..."
                className="w-full pl-8 pr-3 py-2 rounded-xl border border-[#164232]/15 bg-white text-xs focus:outline-none focus:border-[#164232]"
              />
            </div>

            {!stickerSearch.trim() && (
              <div className="flex flex-wrap gap-1">
                {STICKER_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setStickerCat(cat)}
                    className={`px-2 py-1 rounded-lg text-[10px] font-semibold transition-colors cursor-pointer ${
                      stickerCat === cat
                        ? 'bg-[#164232] text-white'
                        : 'bg-white border border-[#164232]/12 text-[#344B3E] hover:bg-[#F3EFE4]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}

            <div className="grid grid-cols-4 gap-2">
              {filteredStickers.map((stk) => (
                <button
                  key={stk.id}
                  type="button"
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData(
                      'application/vennify-sticker',
                      JSON.stringify({
                        id: stk.id,
                        label: stk.label,
                        emoji: stk.emoji,
                      })
                    );
                  }}
                  onClick={() =>
                    onAddSticker({
                      id: stk.id,
                      label: stk.label,
                      emoji: stk.emoji,
                    })
                  }
                  title={stk.label}
                  className="aspect-square rounded-xl bg-white border border-[#164232]/12 hover:border-[#164232] hover:scale-105 transition-all flex items-center justify-center text-2xl cursor-pointer"
                >
                  {stk.emoji}
                </button>
              ))}
            </div>
          </div>
        );

      case 'shapes':
        return (
          <div className="space-y-3">
            <h3 className="font-display text-sm font-bold text-[#164232]">
              Shapes &amp; Frames
            </h3>
            <p className="text-[11px] text-[#4A5E52]">
              Double-click any shape on the canvas to add text inside it.
            </p>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  { id: 'circle', label: 'Circle' },
                  { id: 'square', label: 'Square' },
                  { id: 'rectangle', label: 'Rectangle' },
                  { id: 'triangle', label: 'Triangle' },
                  { id: 'star', label: 'Star' },
                  { id: 'heart', label: 'Heart' },
                  { id: 'speech-bubble', label: 'Speech Bubble' },
                  { id: 'ribbon', label: 'Banner Ribbon' },
                  { id: 'frame', label: 'Dashed Frame' },
                  { id: 'line', label: 'Solid Line' },
                  { id: 'dotted-line', label: 'Dotted Line' },
                ] as { id: ShapeKind; label: string }[]
              ).map((sh) => (
                <button
                  key={sh.id}
                  type="button"
                  onClick={() => onAddShape(sh.id)}
                  className="px-3 py-2.5 rounded-xl bg-white border border-[#164232]/15 hover:border-[#164232] text-xs font-semibold text-[#164232] text-left cursor-pointer transition-colors"
                >
                  {sh.label}
                </button>
              ))}
            </div>
          </div>
        );

      case 'arrows':
        return (
          <div className="space-y-3">
            <h3 className="font-display text-sm font-bold text-[#164232]">
              Arrows &amp; Connectors
            </h3>
            <div>
              <label className="block text-[11px] font-medium text-[#4A5E52] mb-1.5">
                Connector Color
              </label>
              <div className="flex flex-wrap gap-1.5">
                {COLOR_SWATCHES.slice(0, 8).map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setArrowColor(c)}
                    style={{ backgroundColor: c }}
                    className={`w-6 h-6 rounded-full border cursor-pointer ${
                      arrowColor === c
                        ? 'ring-2 ring-offset-1 ring-[#164232]'
                        : 'border-black/15'
                    }`}
                  />
                ))}
              </div>
            </div>

            <div className="space-y-2">
              {(
                [
                  { id: 'straight', label: 'Straight Arrow' },
                  { id: 'curved', label: 'Curved Arrow' },
                  { id: 'double-headed', label: 'Double-Headed Arrow' },
                  { id: 'connector', label: 'Connecting Line' },
                  { id: 'dotted', label: 'Dotted Arrow' },
                ] as { id: ArrowKind; label: string }[]
              ).map((arr) => (
                <button
                  key={arr.id}
                  type="button"
                  onClick={() => onAddArrow(arr.id, arrowColor)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#164232]/15 hover:border-[#164232] text-xs font-semibold text-[#164232] flex items-center justify-between cursor-pointer"
                >
                  <span>{arr.label}</span>
                  <ArrowRight className="w-4 h-4" style={{ color: arrowColor }} />
                </button>
              ))}
            </div>
          </div>
        );

      case 'media':
        return (
          <div className="space-y-4">
            <h3 className="font-display text-sm font-bold text-[#164232]">
              Images &amp; Animated GIFs
            </h3>

            {/* Upload from Device */}
            <div className="p-3.5 rounded-xl bg-white border border-[#164232]/15 space-y-2">
              <div className="text-xs font-bold text-[#164232]">
                Upload Image or GIF
              </div>
              <p className="text-[11px] text-[#5C6F63]">
                Supports JPG, PNG, WebP, and animated GIF files from your phone, tablet,
                or computer.
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full py-2.5 rounded-xl bg-[#164232] text-white text-xs font-semibold hover:bg-[#1E5631] flex items-center justify-center gap-2 cursor-pointer"
              >
                <Upload className="w-4 h-4" />
                <span>Choose File from Device</span>
              </button>
            </div>

            {/* Add via URL */}
            <form
              onSubmit={handleAddByUrl}
              className="p-3.5 rounded-xl bg-white border border-[#164232]/15 space-y-2"
            >
              <div className="text-xs font-bold text-[#164232]">
                Add Image or GIF via URL
              </div>
              <input
                type="url"
                value={mediaUrlInput}
                onChange={(e) => setMediaUrlInput(e.target.value)}
                placeholder="https://example.com/photo.gif"
                className="w-full px-2.5 py-2 rounded-lg border border-[#164232]/20 text-xs focus:outline-none focus:border-[#164232]"
              />
              <button
                type="submit"
                className="w-full py-2 rounded-lg border border-[#164232]/25 bg-[#FBF8F1] text-xs font-semibold text-[#164232] hover:bg-[#EFECE3] cursor-pointer"
              >
                Insert from URL
              </button>
              {mediaError && (
                <p className="text-[11px] text-[#B92B27] font-medium">
                  {mediaError}
                </p>
              )}
            </form>

            {/* Real Wikimedia Commons Image Search */}
            <div className="p-3.5 rounded-xl bg-white border border-[#164232]/15 space-y-2.5">
              <div className="text-xs font-bold text-[#164232]">
                Search Wikimedia Commons
              </div>
              <form onSubmit={handleWikimediaSearch} className="flex gap-1.5">
                <input
                  type="text"
                  value={wikiQuery}
                  onChange={(e) => setWikiQuery(e.target.value)}
                  placeholder="e.g., butterfly, Bangkok, cat"
                  className="flex-1 px-2.5 py-1.5 rounded-lg border border-[#164232]/20 text-xs focus:outline-none focus:border-[#164232]"
                />
                <button
                  type="submit"
                  disabled={wikiLoading}
                  className="px-3 py-1.5 rounded-lg bg-[#164232] text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                >
                  {wikiLoading ? '...' : 'Go'}
                </button>
              </form>
              {wikiError && (
                <p className="text-[11px] text-[#B92B27] leading-relaxed">
                  {wikiError}
                </p>
              )}
              {wikiResults.length > 0 && (
                <div className="grid grid-cols-3 gap-1.5 max-h-48 overflow-y-auto studio-scroll">
                  {wikiResults.map((res) => (
                    <button
                      key={res.pageid}
                      type="button"
                      onClick={() =>
                        onAddImage(
                          res.thumbUrl,
                          res.title,
                          res.thumbUrl.toLowerCase().endsWith('.gif')
                        )
                      }
                      title={res.title}
                      className="aspect-square rounded-lg overflow-hidden border border-[#164232]/15 hover:border-[#164232] bg-[#FBF8F1] cursor-pointer"
                    >
                      <img
                        src={res.thumbUrl}
                        alt={res.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        );

      case 'background':
        return (
          <div className="space-y-4">
            <h3 className="font-display text-sm font-bold text-[#164232]">
              Canvas Background
            </h3>

            {/* Preset Groups */}
            {(['Christmas', 'Clean & Paper', 'Pastel', 'Gradients'] as const).map(
              (group) => (
                <div key={group} className="space-y-1.5">
                  <div className="text-[11px] font-semibold text-[#5C6F63]">
                    {group}
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {BACKGROUND_PRESETS.filter((p) => p.group === group).map(
                      (preset) => (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => onUpdateBackground(preset.background)}
                          className="p-2 rounded-xl border border-[#164232]/15 hover:border-[#164232] bg-white text-left flex items-center gap-2 cursor-pointer"
                        >
                          <span
                            className="w-6 h-6 rounded-lg border border-black/10 shrink-0"
                            style={{
                              backgroundColor: preset.background.color,
                              backgroundImage: preset.background.gradientCss,
                            }}
                          />
                          <span className="text-[11px] font-medium text-[#17261E] truncate">
                            {preset.label}
                          </span>
                        </button>
                      )
                    )}
                  </div>
                </div>
              )
            )}

            {/* Custom Solid Color & Pattern */}
            <div className="p-3 rounded-xl bg-white border border-[#164232]/15 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#164232]">
                  Custom Color
                </span>
                <input
                  type="color"
                  value={page.background.color}
                  onChange={(e) =>
                    onUpdateBackground({
                      kind: 'solid',
                      color: e.target.value,
                      gradientCss: undefined,
                    })
                  }
                  className="w-10 h-7 rounded border border-[#164232]/15 cursor-pointer"
                />
              </div>

              <div>
                <div className="text-[11px] font-medium text-[#4A5E52] mb-1.5">
                  Overlay Pattern
                </div>
                <div className="flex flex-wrap gap-1">
                  {PATTERN_OPTIONS.map((pat) => (
                    <button
                      key={pat.id}
                      type="button"
                      onClick={() =>
                        onUpdateBackground({ pattern: pat.id as BackgroundPattern })
                      }
                      className={`px-2 py-1 rounded-lg text-[11px] font-medium cursor-pointer ${
                        page.background.pattern === pat.id
                          ? 'bg-[#164232] text-white'
                          : 'bg-[#F3EFE4] text-[#344B3E]'
                      }`}
                    >
                      {pat.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Upload Background Image */}
            <div className="p-3 rounded-xl bg-white border border-[#164232]/15 space-y-2.5">
              <div className="text-xs font-semibold text-[#164232]">
                Upload Background Image
              </div>
              <input
                ref={bgFileInputRef}
                type="file"
                accept="image/*"
                onChange={handleBgFileUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => bgFileInputRef.current?.click()}
                className="w-full py-2 rounded-xl border border-[#164232]/20 bg-[#FBF8F1] text-xs font-semibold text-[#164232] hover:bg-[#EFECE3] cursor-pointer"
              >
                Choose Background Image
              </button>
              {bgUploadError && (
                <p className="text-[11px] text-[#B92B27]">{bgUploadError}</p>
              )}
              {page.background.kind === 'image' && (
                <div>
                  <label className="flex justify-between text-[11px] font-medium text-[#4A5E52] mb-1">
                    <span>Readability Veil</span>
                    <span className="font-mono">
                      {Math.round(page.background.imageOverlayOpacity * 100)}%
                    </span>
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={0.85}
                    step={0.05}
                    value={page.background.imageOverlayOpacity}
                    onChange={(e) =>
                      onUpdateBackground({
                        imageOverlayOpacity: Number(e.target.value),
                      })
                    }
                    className="w-full accent-[#164232]"
                  />
                </div>
              )}
            </div>
          </div>
        );

      case 'venn':
        return (
          <div className="space-y-4">
            <h3 className="font-display text-sm font-bold text-[#164232]">
              Venn Circles Setup
            </h3>

            <div className="p-3 rounded-xl bg-white border border-[#164232]/15 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#164232]">
                  Center Overlap Label
                </span>
                <button
                  type="button"
                  onClick={onToggleOverlapLabel}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                    page.showOverlapLabel
                      ? 'bg-[#C9942D] text-[#17261E]'
                      : 'bg-[#EFECE3] text-[#4A5E52]'
                  }`}
                >
                  {page.showOverlapLabel ? 'Shown' : 'Hidden'}
                </button>
              </div>
              {page.showOverlapLabel && (
                <input
                  type="text"
                  value={page.overlapLabel}
                  onChange={(e) => onUpdateOverlapLabel(e.target.value)}
                  placeholder="Both / Similarities"
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[#164232]/20 text-xs"
                />
              )}
            </div>

            <div className="space-y-2">
              <div className="text-xs font-semibold text-[#164232]">
                Circles on This Page ({vennCircles.length})
              </div>
              {vennCircles.map((c, idx) => (
                <div
                  key={c.id}
                  className="p-2.5 rounded-xl bg-white border border-[#164232]/15 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-[#5C6F63]">
                      Circle {idx + 1}
                    </span>
                    <input
                      type="color"
                      value={c.strokeColor}
                      onChange={(e) =>
                        onUpdateObject(c.id, {
                          strokeColor: e.target.value,
                          fillColor: e.target.value,
                          labelColor: e.target.value,
                        })
                      }
                      className="w-7 h-6 rounded border border-black/15 cursor-pointer"
                    />
                  </div>
                  <input
                    type="text"
                    value={c.label}
                    onChange={(e) =>
                      onUpdateObject(c.id, { label: e.target.value })
                    }
                    className="w-full px-2.5 py-1.5 rounded-lg border border-[#164232]/15 text-xs font-semibold"
                  />
                </div>
              ))}
            </div>

            <div className="space-y-2">
              <button
                type="button"
                onClick={onAddVennCircle}
                className="w-full py-2.5 rounded-xl bg-[#164232] text-white text-xs font-semibold hover:bg-[#1E5631] cursor-pointer"
              >
                + Add Extra Venn Circle (3-Circle Venn)
              </button>
              <button
                type="button"
                onClick={onResetVennCircles}
                className="w-full py-2 rounded-xl border border-[#164232]/20 bg-white text-xs font-semibold text-[#164232] hover:bg-[#F3EFE4] flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Default 2-Circle Layout</span>
              </button>
            </div>
          </div>
        );

      case 'wordbank':
        return (
          <WordBankPanel
            customVocab={customVocab}
            onAddCustomVocab={onAddCustomVocab}
            onDeleteCustomVocab={onDeleteCustomVocab}
            onInsertPhraseToCanvas={onInsertPhraseToCanvas}
            onInsertPhraseToSummary={onInsertPhraseToSummary}
          />
        );
    }
  };

  const navItems: { id: ToolTab; label: string; icon: React.ReactNode }[] = [
    { id: 'properties', label: 'Style', icon: <SlidersHorizontal className="w-4 h-4" /> },
    { id: 'wordbank', label: 'Words', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'text', label: 'Text', icon: <Type className="w-4 h-4" /> },
    { id: 'stickers', label: 'Stickers', icon: <Smile className="w-4 h-4" /> },
    { id: 'shapes', label: 'Shapes', icon: <Shapes className="w-4 h-4" /> },
    { id: 'arrows', label: 'Arrows', icon: <ArrowRight className="w-4 h-4" /> },
    { id: 'media', label: 'Media', icon: <ImageIcon className="w-4 h-4" /> },
    { id: 'background', label: 'Bg', icon: <Palette className="w-4 h-4" /> },
    { id: 'venn', label: 'Venn', icon: <Circle className="w-4 h-4" /> },
  ];

  return (
    <>
      {/* Desktop Right Editing Sidebar */}
      <aside className="hidden lg:flex w-[348px] shrink-0 border-l border-[#164232]/12 bg-[#FBF8F1] h-full overflow-hidden no-print">
        {/* Drawer Content */}
        <div className="flex-1 overflow-y-auto studio-scroll p-4">
          {renderDrawerBody()}
        </div>

        {/* Vertical Icon Tool Rail */}
        <div className="w-16 shrink-0 border-l border-[#164232]/10 bg-white py-2 px-1.5 flex flex-col items-center gap-1 overflow-y-auto studio-scroll">
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeTab(item.id)}
                className={`w-full py-2 px-1 rounded-xl flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
                  active
                    ? item.id === 'wordbank'
                      ? 'bg-[#C9942D] text-[#17261E]'
                      : 'bg-[#164232] text-white'
                    : 'text-[#344B3E] hover:bg-[#F3EFE4]'
                }`}
              >
                {item.icon}
                <span className="text-[10px] font-semibold leading-none">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </aside>

      {/* Mobile / Tablet Bottom Dock + Expandable Drawer */}
      <div className="lg:hidden no-print">
        {mobileSheetOpen && (
          <div className="fixed inset-x-0 bottom-[60px] z-40 max-h-[58vh] rounded-t-2xl bg-[#FBF8F1] border-t border-[#164232]/20 shadow-2xl flex flex-col">
            <div className="px-4 py-2.5 bg-white border-b border-[#164232]/10 rounded-t-2xl flex items-center justify-between">
              <span className="font-display text-sm font-bold text-[#164232] capitalize">
                {navItems.find((n) => n.id === activeTab)?.label || activeTab} Tool
              </span>
              <button
                type="button"
                onClick={() => onSetMobileSheetOpen(false)}
                className="w-8 h-8 rounded-lg border border-[#164232]/15 flex items-center justify-center text-[#164232]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 overflow-y-auto studio-scroll flex-1">
              {renderDrawerBody()}
            </div>
          </div>
        )}

        <nav
          aria-label="Mobile editing tools"
          className="fixed bottom-0 inset-x-0 z-40 h-[60px] bg-white border-t border-[#164232]/15 px-2 flex items-center gap-1 overflow-x-auto no-scrollbar"
        >
          {navItems.map((item) => {
            const active = activeTab === item.id && mobileSheetOpen;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (active) {
                    onSetMobileSheetOpen(false);
                  } else {
                    onChangeTab(item.id);
                    onSetMobileSheetOpen(true);
                  }
                }}
                className={`min-w-[54px] h-[44px] px-2 rounded-xl flex flex-col items-center justify-center gap-0.5 shrink-0 transition-colors ${
                  active
                    ? 'bg-[#164232] text-white'
                    : 'text-[#344B3E] hover:bg-[#F3EFE4]'
                }`}
              >
                {item.icon}
                <span className="text-[10px] font-semibold leading-none">
                  {item.label}
                </span>
              </button>
            );
          })}
        </nav>
      </div>
    </>
  );
};
