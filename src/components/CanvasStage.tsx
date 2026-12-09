import React, { useMemo, useRef, useState } from 'react';
import { CANVAS_HEIGHT, CANVAS_WIDTH } from '../data/templates';
import { SUMMARY_SENTENCE_STARTERS } from '../data/wordBank';
import {
  BackgroundPattern,
  CanvasObject,
  SummarySection,
  VennCircleObject,
  VennPage,
} from '../types/vennify';
import { CanvasObjectView } from './CanvasObjectView';

interface CanvasStageProps {
  page: VennPage;
  zoom: number;
  selectedIds: string[];
  editingId: string | null;
  isExporting?: boolean;
  previewMode?: boolean;
  stageRef?: React.RefObject<HTMLDivElement | null>;
  onSelectIds: (ids: string[]) => void;
  onStartEdit: (id: string | null) => void;
  onUpdateObject: (id: string, patch: Partial<CanvasObject>, pushHistory?: boolean) => void;
  onCommitObjectsSnapshot: () => void;
  onUpdatePageMeta: (
    patch: Partial<
      Pick<
        VennPage,
        | 'topicTitle'
        | 'groupName'
        | 'studentNames'
        | 'overlapLabel'
      >
    >
  ) => void;
  onUpdateSummary: (patch: Partial<SummarySection>) => void;
  onDropWordPhrase?: (phrase: string, x: number, y: number) => void;
  onDropSticker?: (
    sticker: { id: string; label: string; emoji?: string },
    x: number,
    y: number
  ) => void;
}

function getPatternClass(pattern: BackgroundPattern): string {
  switch (pattern) {
    case 'dots':
      return 'pattern-dots';
    case 'grid':
      return 'pattern-grid';
    case 'stripes':
      return 'pattern-stripes';
    case 'notebook':
      return 'pattern-notebook';
    case 'snowflakes':
      return 'pattern-snowflakes';
    case 'stars':
      return 'pattern-stars';
    default:
      return '';
  }
}

export const CanvasStage: React.FC<CanvasStageProps> = ({
  page,
  zoom,
  selectedIds,
  editingId,
  isExporting = false,
  previewMode = false,
  stageRef,
  onSelectIds,
  onStartEdit,
  onUpdateObject,
  onCommitObjectsSnapshot,
  onUpdatePageMeta,
  onUpdateSummary,
  onDropWordPhrase,
  onDropSticker,
}) => {
  const internalRef = useRef<HTMLDivElement>(null);
  const boardRef = stageRef || internalRef;

  const [marquee, setMarquee] = useState<{
    startX: number;
    startY: number;
    endX: number;
    endY: number;
  } | null>(null);
  const [liveAngle, setLiveAngle] = useState<number | null>(null);

  const nonInteractive = isExporting || previewMode;

  const sortedObjects = useMemo(
    () => [...page.objects].sort((a, b) => a.zIndex - b.zIndex),
    [page.objects]
  );

  // Calculate dynamic overlap label anchor between first 2 Venn circles
  const overlapAnchor = useMemo(() => {
    if (!page.showOverlapLabel) return null;
    const circles = page.objects.filter(
      (o): o is VennCircleObject => o.type === 'venn-circle'
    );
    if (circles.length < 2) return null;
    const c1 = circles[0];
    const c2 = circles[1];
    const cx1 = c1.x + c1.width / 2;
    const cy1 = c1.y + c1.height / 2;
    const cx2 = c2.x + c2.width / 2;
    const cy2 = c2.y + c2.height / 2;
    const r1 = Math.min(c1.width, c1.height) / 2;
    const r2 = Math.min(c2.width, c2.height) / 2;
    const dist = Math.hypot(cx2 - cx1, cy2 - cy1);

    // Only show overlap label if circles overlap or touch closely
    if (dist > r1 + r2 - 16) return null;

    const midX = (cx1 + cx2) / 2;
    const topY = Math.min(cy1 - r1 * 0.48, cy2 - r2 * 0.48);
    return { x: midX, y: Math.max(120, topY) };
  }, [page.objects, page.showOverlapLabel]);

  const toCanvasCoords = (clientX: number, clientY: number) => {
    const el = boardRef.current;
    if (!el) return { x: 0, y: 0 };
    const rect = el.getBoundingClientRect();
    return {
      x: (clientX - rect.left) / zoom,
      y: (clientY - rect.top) / zoom,
    };
  };

  // Start dragging selected object(s)
  const handlePointerDownMove = (e: React.PointerEvent, obj: CanvasObject) => {
    if (nonInteractive) return;
    if (editingId === obj.id) return;
    e.stopPropagation();

    const isAlreadySelected = selectedIds.includes(obj.id);
    let nextSelected = selectedIds;

    if (e.shiftKey) {
      nextSelected = isAlreadySelected
        ? selectedIds.filter((id) => id !== obj.id)
        : [...selectedIds, obj.id];
      onSelectIds(nextSelected);
    } else if (!isAlreadySelected) {
      nextSelected = [obj.id];
      onSelectIds(nextSelected);
    }

    if (editingId && editingId !== obj.id) {
      onStartEdit(null);
    }

    if (obj.locked) return;

    const movingObjs = page.objects.filter(
      (o) => nextSelected.includes(o.id) && !o.locked
    );
    if (movingObjs.length === 0) return;

    const startClientX = e.clientX;
    const startClientY = e.clientY;
    const initialPositions = movingObjs.map((o) => ({
      id: o.id,
      x: o.x,
      y: o.y,
    }));
    let didMove = false;

    const handleMove = (ev: PointerEvent) => {
      const dx = (ev.clientX - startClientX) / zoom;
      const dy = (ev.clientY - startClientY) / zoom;
      if (Math.abs(dx) > 1.5 || Math.abs(dy) > 1.5) {
        didMove = true;
      }
      initialPositions.forEach((init) => {
        onUpdateObject(
          init.id,
          {
            x: Math.round(init.x + dx),
            y: Math.round(init.y + dy),
          },
          false
        );
      });
    };

    const handleUp = () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      if (didMove) {
        onCommitObjectsSnapshot();
      }
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
  };

  // Resize handle
  const handlePointerDownResize = (
    e: React.PointerEvent,
    obj: CanvasObject,
    handle: 'nw' | 'ne' | 'sw' | 'se' | 'e' | 'w'
  ) => {
    if (nonInteractive || obj.locked) return;
    e.stopPropagation();

    const startClientX = e.clientX;
    const startClientY = e.clientY;
    const init = {
      x: obj.x,
      y: obj.y,
      width: obj.width,
      height: obj.height,
    };
    const isCircle = obj.type === 'venn-circle';
    let didResize = false;

    const handleMove = (ev: PointerEvent) => {
      const dx = (ev.clientX - startClientX) / zoom;
      const dy = (ev.clientY - startClientY) / zoom;
      if (Math.abs(dx) > 1 || Math.abs(dy) > 1) didResize = true;

      let nx = init.x;
      let ny = init.y;
      let nw = init.width;
      let nh = init.height;

      const minSize = isCircle ? 120 : 32;

      if (handle === 'e') {
        nw = Math.max(minSize, init.width + dx);
      } else if (handle === 'w') {
        const nextW = Math.max(minSize, init.width - dx);
        nx = init.x + (init.width - nextW);
        nw = nextW;
      } else {
        if (handle.includes('e')) {
          nw = Math.max(minSize, init.width + dx);
        }
        if (handle.includes('w')) {
          const nextW = Math.max(minSize, init.width - dx);
          nx = init.x + (init.width - nextW);
          nw = nextW;
        }
        if (handle.includes('s')) {
          nh = Math.max(minSize, init.height + dy);
        }
        if (handle.includes('n')) {
          const nextH = Math.max(minSize, init.height - dy);
          ny = init.y + (init.height - nextH);
          nh = nextH;
        }
        if (isCircle) {
          const side = Math.max(nw, nh);
          if (handle.includes('w')) nx = init.x + (init.width - side);
          if (handle.includes('n')) ny = init.y + (init.height - side);
          nw = side;
          nh = side;
        }
      }

      onUpdateObject(
        obj.id,
        {
          x: Math.round(nx),
          y: Math.round(ny),
          width: Math.round(nw),
          height: Math.round(nh),
        },
        false
      );
    };

    const handleUp = () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      if (didResize) onCommitObjectsSnapshot();
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
  };

  // Rotate handle
  const handlePointerDownRotate = (e: React.PointerEvent, obj: CanvasObject) => {
    if (nonInteractive || obj.locked) return;
    e.stopPropagation();

    const centerX = obj.x + obj.width / 2;
    const centerY = obj.y + obj.height / 2;
    let didRotate = false;

    const handleMove = (ev: PointerEvent) => {
      const pt = toCanvasCoords(ev.clientX, ev.clientY);
      const rad = Math.atan2(pt.y - centerY, pt.x - centerX);
      let deg = Math.round((rad * 180) / Math.PI + 90);
      if (deg < -180) deg += 360;
      if (deg > 180) deg -= 360;
      // Snap to 0, 45, 90, -45, -90 within 4 deg
      const snaps = [0, 45, 90, 135, 180, -45, -90, -135, -180];
      for (const s of snaps) {
        if (Math.abs(deg - s) <= 4) {
          deg = s;
          break;
        }
      }
      didRotate = true;
      setLiveAngle(deg);
      onUpdateObject(obj.id, { rotation: deg }, false);
    };

    const handleUp = () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      setLiveAngle(null);
      if (didRotate) onCommitObjectsSnapshot();
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
  };

  // Marquee selection on empty canvas background
  const handleCanvasPointerDown = (e: React.PointerEvent) => {
    if (nonInteractive) return;
    if (e.target !== e.currentTarget && !(e.target as HTMLElement).dataset.canvasBg) {
      return;
    }
    onStartEdit(null);
    const startPt = toCanvasCoords(e.clientX, e.clientY);
    setMarquee({
      startX: startPt.x,
      startY: startPt.y,
      endX: startPt.x,
      endY: startPt.y,
    });

    const handleMove = (ev: PointerEvent) => {
      const curPt = toCanvasCoords(ev.clientX, ev.clientY);
      setMarquee({
        startX: startPt.x,
        startY: startPt.y,
        endX: curPt.x,
        endY: curPt.y,
      });
    };

    const handleUp = (ev: PointerEvent) => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      const endPt = toCanvasCoords(ev.clientX, ev.clientY);
      const minX = Math.min(startPt.x, endPt.x);
      const maxX = Math.max(startPt.x, endPt.x);
      const minY = Math.min(startPt.y, endPt.y);
      const maxY = Math.max(startPt.y, endPt.y);

      if (maxX - minX > 8 || maxY - minY > 8) {
        const hitIds = page.objects
          .filter((o) => {
            const ox2 = o.x + o.width;
            const oy2 = o.y + o.height;
            return o.x < maxX && ox2 > minX && o.y < maxY && oy2 > minY;
          })
          .map((o) => o.id);
        onSelectIds(hitIds);
      } else {
        onSelectIds([]);
      }
      setMarquee(null);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
  };

  // Summary box resize handle
  const handleSummaryResize = (e: React.PointerEvent) => {
    if (nonInteractive) return;
    e.stopPropagation();
    const startY = e.clientY;
    const startHeight = page.summary.height;

    const handleMove = (ev: PointerEvent) => {
      const dy = (startY - ev.clientY) / zoom;
      const nextHeight = Math.max(110, Math.min(270, Math.round(startHeight + dy)));
      onUpdateSummary({ height: nextHeight });
    };

    const handleUp = () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
  };

  const handleInsertStarter = (starter: string) => {
    const clean = starter.replace(/…/g, '').trim();
    const existing = page.summary.text;
    const prefix = existing && !existing.endsWith(' ') && !existing.endsWith('\n') ? ' ' : '';
    onUpdateSummary({ text: `${existing}${prefix}${clean} ` });
  };

  // Drag-and-drop from Word Bank or Stickers
  const handleDragOver = (e: React.DragEvent) => {
    if (nonInteractive) return;
    if (
      e.dataTransfer.types.includes('application/vennify-phrase') ||
      e.dataTransfer.types.includes('application/vennify-sticker')
    ) {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'copy';
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    if (nonInteractive) return;
    const phrase = e.dataTransfer.getData('application/vennify-phrase');
    const stickerRaw = e.dataTransfer.getData('application/vennify-sticker');
    const pt = toCanvasCoords(e.clientX, e.clientY);

    if (phrase && onDropWordPhrase) {
      e.preventDefault();
      onDropWordPhrase(phrase, Math.round(pt.x), Math.round(pt.y));
    } else if (stickerRaw && onDropSticker) {
      e.preventDefault();
      try {
        const parsed = JSON.parse(stickerRaw) as {
          id: string;
          label: string;
          emoji?: string;
        };
        onDropSticker(parsed, Math.round(pt.x), Math.round(pt.y));
      } catch {
        // ignore invalid json
      }
    }
  };

  // Background styles
  const bgStyle: React.CSSProperties = {
    backgroundColor: page.background.color || '#FBF8F1',
  };
  if (page.background.kind === 'gradient' && page.background.gradientCss) {
    bgStyle.backgroundImage = page.background.gradientCss;
  } else if (page.background.kind === 'image' && page.background.imageUrl) {
    bgStyle.backgroundImage = `url(${page.background.imageUrl})`;
    bgStyle.backgroundSize = 'cover';
    bgStyle.backgroundPosition = 'center';
  }

  return (
    <div
      ref={boardRef}
      onPointerDown={handleCanvasPointerDown}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      style={{
        width: `${CANVAS_WIDTH}px`,
        height: `${CANVAS_HEIGHT}px`,
        transform: `scale(${zoom})`,
        transformOrigin: 'top left',
        ...bgStyle,
        touchAction: nonInteractive ? 'auto' : 'none',
      }}
      className="relative rounded-2xl shadow-[0_12px_36px_-10px_rgba(22,66,50,0.18)] border border-[#164232]/15 overflow-hidden select-none"
    >
      {/* Background Image Readability Scrim */}
      {page.background.kind === 'image' && page.background.imageOverlayOpacity > 0 && (
        <div
          data-canvas-bg="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundColor: `rgba(255, 255, 255, ${page.background.imageOverlayOpacity})`,
          }}
        />
      )}

      {/* Decorative Pattern Overlay */}
      {page.background.pattern !== 'none' && (
        <div
          data-canvas-bg="true"
          className={`absolute inset-0 pointer-events-none ${getPatternClass(
            page.background.pattern
          )}`}
        />
      )}

      {/* Top Header Strip (Topic Title + Group & Student Names) */}
      <div
        data-canvas-bg="true"
        className="absolute top-0 left-0 right-0 h-[78px] px-7 flex items-center justify-between gap-6 border-b border-[#164232]/10 bg-white/75 backdrop-blur-[2px] z-20"
      >
        <div className="flex-1 min-w-0">
          {nonInteractive ? (
            <h2 className="font-display text-2xl font-bold text-[#164232] truncate">
              {page.topicTitle || 'Compare & Contrast Venn Diagram'}
            </h2>
          ) : (
            <input
              type="text"
              value={page.topicTitle}
              onChange={(e) => onUpdatePageMeta({ topicTitle: e.target.value })}
              onPointerDown={(e) => e.stopPropagation()}
              placeholder="Enter Venn Diagram Title..."
              className="w-full font-display text-2xl font-bold text-[#164232] bg-transparent border-b border-transparent hover:border-[#164232]/25 focus:border-[#164232] focus:outline-none py-0.5"
            />
          )}
        </div>

        <div className="flex items-center gap-4 shrink-0">
          <div className="text-right">
            <span className="block text-[10px] font-semibold text-[#5C6F63] tracking-wide">
              Group
            </span>
            {nonInteractive ? (
              <span className="text-sm font-semibold text-[#164232]">
                {page.groupName}
              </span>
            ) : (
              <input
                type="text"
                value={page.groupName}
                onChange={(e) => onUpdatePageMeta({ groupName: e.target.value })}
                onPointerDown={(e) => e.stopPropagation()}
                placeholder="Group Name"
                className="w-36 text-right text-sm font-semibold text-[#164232] bg-white/70 px-2 py-0.5 rounded-md border border-[#164232]/15 focus:outline-none focus:border-[#164232]"
              />
            )}
          </div>

          <div className="h-8 w-px bg-[#164232]/15" />

          <div className="text-right">
            <span className="block text-[10px] font-semibold text-[#B92B27] tracking-wide">
              Students
            </span>
            {nonInteractive ? (
              <span className="text-sm font-medium text-[#17261E]">
                {page.studentNames}
              </span>
            ) : (
              <input
                type="text"
                value={page.studentNames}
                onChange={(e) =>
                  onUpdatePageMeta({ studentNames: e.target.value })
                }
                onPointerDown={(e) => e.stopPropagation()}
                placeholder="Student Names"
                className="w-56 text-right text-sm font-medium text-[#17261E] bg-white/70 px-2 py-0.5 rounded-md border border-[#164232]/15 focus:outline-none focus:border-[#164232]"
              />
            )}
          </div>
        </div>
      </div>

      {/* Dynamic Overlap Center Label */}
      {overlapAnchor && (
        <div
          style={{
            left: `${overlapAnchor.x}px`,
            top: `${overlapAnchor.y}px`,
          }}
          className="absolute -translate-x-1/2 z-10 pointer-events-none"
        >
          <div className="px-3 py-1 rounded-full bg-[#FEF7E6]/95 border border-[#C9942D]/50 text-[#70551B] font-display font-bold text-sm shadow-2xs whitespace-nowrap">
            {page.overlapLabel || 'Both / Similarities'}
          </div>
        </div>
      )}

      {/* Interactive Objects Layer */}
      {sortedObjects.map((obj) => (
        <CanvasObjectView
          key={obj.id}
          obj={obj}
          isSelected={selectedIds.includes(obj.id)}
          isEditing={editingId === obj.id}
          isExporting={nonInteractive}
          onPointerDownMove={handlePointerDownMove}
          onPointerDownResize={handlePointerDownResize}
          onPointerDownRotate={handlePointerDownRotate}
          onStartEdit={(id) => onStartEdit(id)}
          onEndEdit={() => onStartEdit(null)}
          onUpdateObject={(id, patch) => onUpdateObject(id, patch, true)}
        />
      ))}

      {/* Live Rotation Angle Pill */}
      {liveAngle !== null && !nonInteractive && (
        <div className="absolute top-22 left-1/2 -translate-x-1/2 z-40 px-3 py-1 rounded-full bg-[#164232] text-white text-xs font-mono font-semibold shadow-md">
          {liveAngle}°
        </div>
      )}

      {/* Marquee Selection Box */}
      {marquee && !nonInteractive && (
        <div
          style={{
            left: `${Math.min(marquee.startX, marquee.endX)}px`,
            top: `${Math.min(marquee.startY, marquee.endY)}px`,
            width: `${Math.abs(marquee.endX - marquee.startX)}px`,
            height: `${Math.abs(marquee.endY - marquee.startY)}px`,
          }}
          className="absolute z-50 border border-[#164232] bg-[#1E5631]/12 pointer-events-none"
        />
      )}

      {/* LET'S SUMMARIZE! Editable Summary Section */}
      {page.summary.visible && (
        <div
          onPointerDown={(e) => e.stopPropagation()}
          style={{
            height: `${page.summary.height}px`,
            backgroundColor: page.summary.backgroundColor,
            borderColor: page.summary.borderColor,
          }}
          className="absolute left-7 right-7 bottom-5 rounded-2xl border-2 shadow-xs z-30 flex flex-col overflow-hidden"
        >
          {/* Resize Handle along Top Border */}
          {!nonInteractive && (
            <div
              onPointerDown={handleSummaryResize}
              title="Drag up or down to resize summary box"
              style={{ touchAction: 'none' }}
              className="h-2 w-full cursor-ns-resize flex items-center justify-center bg-black/[0.02] hover:bg-[#C9942D]/20 transition-colors shrink-0"
            >
              <div className="w-10 h-1 rounded-full bg-[#164232]/20" />
            </div>
          )}

          {/* Summary Header + Optional Sentence Starters */}
          <div className="px-4 py-1.5 border-b border-black/8 flex items-center justify-between gap-3 shrink-0 bg-black/[0.015]">
            <div className="flex items-center gap-2 shrink-0">
              <span className="font-display font-bold text-sm tracking-wide text-[#164232]">
                {page.summary.title}
              </span>
            </div>

            {!nonInteractive && (
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                <span className="text-[11px] text-[#5C6F63] whitespace-nowrap shrink-0">
                  Starters:
                </span>
                {SUMMARY_SENTENCE_STARTERS.map((starter) => (
                  <button
                    key={starter}
                    type="button"
                    onClick={() => handleInsertStarter(starter)}
                    className="px-2 py-0.5 rounded-md bg-[#FBF8F1] border border-[#164232]/15 text-[11px] font-medium text-[#164232] hover:bg-[#164232] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {starter}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Summary Text Area */}
          <div className="flex-1 px-4 py-2 overflow-hidden">
            {nonInteractive ? (
              <p
                className="w-full h-full whitespace-pre-wrap break-words leading-relaxed"
                style={{
                  fontFamily: `'${page.summary.fontFamily}', 'Sarabun', sans-serif`,
                  fontSize: `${page.summary.fontSize}px`,
                  color: page.summary.textColor,
                }}
              >
                {page.summary.text ||
                  'Write a short paragraph comparing the two subjects using linking words like Both, Similarly, However, or Whereas.'}
              </p>
            ) : (
              <textarea
                value={page.summary.text}
                onChange={(e) => onUpdateSummary({ text: e.target.value })}
                placeholder="Write a short paragraph comparing your two subjects here... (Click any Sentence Starter above to insert it!)"
                className="w-full h-full resize-none bg-transparent focus:outline-none leading-relaxed studio-scroll placeholder:text-[#88998E]"
                style={{
                  fontFamily: `'${page.summary.fontFamily}', 'Sarabun', sans-serif`,
                  fontSize: `${page.summary.fontSize}px`,
                  color: page.summary.textColor,
                }}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
};
