import React, { useState } from 'react';
import { Lock, Pencil, RotateCw } from 'lucide-react';
import {
  ArrowObject,
  CanvasObject,
  ImageObject,
  ShapeObject,
  StickerObject,
  TextObject,
  VennCircleObject,
} from '../types/vennify';

function hexToRgba(hex: string, alpha: number): string {
  if (!hex || hex === 'transparent') return 'transparent';
  const clean = hex.replace('#', '');
  if (clean.length !== 6 && clean.length !== 3) return hex;
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

interface CanvasObjectViewProps {
  obj: CanvasObject;
  isSelected: boolean;
  isEditing: boolean;
  isExporting: boolean;
  onPointerDownMove: (e: React.PointerEvent, obj: CanvasObject) => void;
  onPointerDownResize: (
    e: React.PointerEvent,
    obj: CanvasObject,
    handle: 'nw' | 'ne' | 'sw' | 'se' | 'e' | 'w'
  ) => void;
  onPointerDownRotate: (e: React.PointerEvent, obj: CanvasObject) => void;
  onStartEdit: (id: string) => void;
  onEndEdit: () => void;
  onUpdateObject: (id: string, patch: Partial<CanvasObject>) => void;
}

export const CanvasObjectView: React.FC<CanvasObjectViewProps> = ({
  obj,
  isSelected,
  isEditing,
  isExporting,
  onPointerDownMove,
  onPointerDownResize,
  onPointerDownRotate,
  onStartEdit,
  onEndEdit,
  onUpdateObject,
}) => {
  const [imgError, setImgError] = useState(false);

  const showHandles = isSelected && !isExporting;

  const renderVennCircle = (circle: VennCircleObject) => {
    return (
      <div className="w-full h-full relative">
        {/* Editable Title Above Circle */}
        <div
          className="absolute left-1/2 -translate-x-1/2 -top-11 w-[260px] text-center pointer-events-auto"
          onDoubleClick={(e) => {
            e.stopPropagation();
            if (!circle.locked && !isExporting) onStartEdit(circle.id);
          }}
        >
          {isEditing && !isExporting ? (
            <input
              type="text"
              autoFocus
              value={circle.label}
              onChange={(e) =>
                onUpdateObject(circle.id, { label: e.target.value })
              }
              onBlur={onEndEdit}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === 'Escape') onEndEdit();
              }}
              onPointerDown={(e) => e.stopPropagation()}
              className="w-full text-center font-display font-bold text-lg px-2 py-0.5 rounded-lg bg-white border border-[#164232]/30 shadow-xs focus:outline-none"
              style={{ color: circle.labelColor }}
            />
          ) : (
            <div
              className="font-display font-bold text-xl leading-tight px-3 py-1 rounded-full inline-block bg-white/85 backdrop-blur-[2px] border border-black/8 shadow-2xs"
              style={{ color: circle.labelColor }}
            >
              {circle.label || 'Topic'}
            </div>
          )}
        </div>

        {/* Circle Shape */}
        <div
          className="w-full h-full rounded-full transition-shadow"
          style={{
            backgroundColor: hexToRgba(circle.fillColor, circle.fillOpacity),
            borderColor: circle.strokeColor,
            borderWidth: `${circle.strokeWidth}px`,
            borderStyle: circle.strokeStyle,
          }}
        />
      </div>
    );
  };

  const renderText = (txt: TextObject) => {
    const bg =
      txt.backgroundColor === 'transparent'
        ? 'transparent'
        : hexToRgba(txt.backgroundColor, txt.backgroundOpacity);

    return (
      <div
        className="w-full h-full overflow-hidden flex flex-col justify-start"
        style={{
          backgroundColor: bg,
          border:
            txt.borderColor && txt.borderColor !== 'transparent'
              ? `1.5px solid ${txt.borderColor}`
              : 'none',
          borderRadius: `${txt.borderRadius}px`,
          padding: `${txt.padding}px`,
          fontFamily: `'${txt.fontFamily}', 'Sarabun', sans-serif`,
          fontSize: `${txt.fontSize}px`,
          color: txt.color,
          textAlign: txt.align,
          fontWeight: txt.bold ? 700 : 400,
          fontStyle: txt.italic ? 'italic' : 'normal',
          textDecoration: txt.underline ? 'underline' : 'none',
          lineHeight: 1.4,
        }}
        onDoubleClick={(e) => {
          e.stopPropagation();
          if (!txt.locked && !isExporting) onStartEdit(txt.id);
        }}
      >
        {isEditing && !isExporting ? (
          <textarea
            autoFocus
            value={txt.text}
            onChange={(e) => onUpdateObject(txt.id, { text: e.target.value })}
            onBlur={onEndEdit}
            onPointerDown={(e) => e.stopPropagation()}
            onKeyDown={(e) => {
              if (e.key === 'Escape') onEndEdit();
            }}
            className="w-full h-full resize-none bg-transparent focus:outline-none studio-scroll"
            style={{
              fontFamily: 'inherit',
              fontSize: 'inherit',
              color: 'inherit',
              textAlign: txt.align,
              fontWeight: 'inherit',
              fontStyle: 'inherit',
              textDecoration: 'inherit',
              lineHeight: 'inherit',
            }}
          />
        ) : (
          <div className="w-full h-full whitespace-pre-wrap break-words overflow-hidden">
            {txt.text || 'Double-click to type...'}
          </div>
        )}
      </div>
    );
  };

  const renderSticker = (stk: StickerObject) => {
    const size = Math.max(24, Math.min(stk.width, stk.height) * 0.72);
    return (
      <div className="w-full h-full flex items-center justify-center select-none">
        {stk.emoji ? (
          <span
            style={{
              fontSize: `${size}px`,
              lineHeight: 1,
            }}
            role="img"
            aria-label={stk.label}
          >
            {stk.emoji}
          </span>
        ) : (
          <svg viewBox="0 0 64 64" className="w-4/5 h-4/5">
            <path d={stk.svgPath || ''} fill={stk.svgColor || '#164232'} />
          </svg>
        )}
      </div>
    );
  };

  const renderShape = (shp: ShapeObject) => {
    const fill = hexToRgba(shp.fillColor, shp.fillOpacity);
    const stroke = shp.strokeColor;
    const sw = shp.strokeWidth;

    const renderSvgGeometry = () => {
      switch (shp.shapeKind) {
        case 'circle':
          return (
            <ellipse
              cx="50"
              cy="50"
              rx="46"
              ry="46"
              fill={fill}
              stroke={stroke}
              strokeWidth={sw}
              vectorEffect="non-scaling-stroke"
            />
          );
        case 'square':
        case 'rectangle':
          return (
            <rect
              x="4"
              y="4"
              width="92"
              height="92"
              rx="8"
              fill={fill}
              stroke={stroke}
              strokeWidth={sw}
              vectorEffect="non-scaling-stroke"
            />
          );
        case 'frame':
          return (
            <rect
              x="4"
              y="4"
              width="92"
              height="92"
              rx="12"
              fill="transparent"
              stroke={stroke}
              strokeWidth={Math.max(3, sw * 1.6)}
              strokeDasharray="6 4"
              vectorEffect="non-scaling-stroke"
            />
          );
        case 'triangle':
          return (
            <polygon
              points="50,6 95,92 5,92"
              fill={fill}
              stroke={stroke}
              strokeWidth={sw}
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
          );
        case 'star':
          return (
            <polygon
              points="50,5 63,36 96,38 70,59 79,92 50,73 21,92 30,59 4,38 37,36"
              fill={fill}
              stroke={stroke}
              strokeWidth={sw}
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
          );
        case 'heart':
          return (
            <path
              d="M50 88 C20 68, 5 48, 5 30 C5 15, 17 6, 30 6 C39 6, 46 11, 50 18 C54 11, 61 6, 70 6 C83 6, 95 15, 95 30 C95 48, 80 68, 50 88 Z"
              fill={fill}
              stroke={stroke}
              strokeWidth={sw}
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
          );
        case 'speech-bubble':
          return (
            <path
              d="M10 10 H90 A6 6 0 0 1 96 16 V68 A6 6 0 0 1 90 74 H40 L20 92 L24 74 H10 A6 6 0 0 1 4 68 V16 A6 6 0 0 1 10 10 Z"
              fill={fill}
              stroke={stroke}
              strokeWidth={sw}
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
          );
        case 'ribbon':
          return (
            <path
              d="M6 18 L94 18 L84 50 L94 82 L6 82 L16 50 Z"
              fill={fill}
              stroke={stroke}
              strokeWidth={sw}
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
          );
        case 'line':
          return (
            <line
              x1="4"
              y1="50"
              x2="96"
              y2="50"
              stroke={stroke}
              strokeWidth={Math.max(2, sw)}
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          );
        case 'dotted-line':
          return (
            <line
              x1="4"
              y1="50"
              x2="96"
              y2="50"
              stroke={stroke}
              strokeWidth={Math.max(2, sw)}
              strokeDasharray="6 6"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          );
      }
    };

    return (
      <div
        className="w-full h-full relative flex items-center justify-center"
        onDoubleClick={(e) => {
          e.stopPropagation();
          if (
            !shp.locked &&
            !isExporting &&
            shp.shapeKind !== 'line' &&
            shp.shapeKind !== 'dotted-line'
          ) {
            onStartEdit(shp.id);
          }
        }}
      >
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="w-full h-full overflow-visible"
        >
          {renderSvgGeometry()}
        </svg>

        {shp.shapeKind !== 'line' && shp.shapeKind !== 'dotted-line' && (
          <div className="absolute inset-2 flex items-center justify-center text-center pointer-events-none">
            {isEditing && !isExporting ? (
              <input
                type="text"
                autoFocus
                value={shp.text || ''}
                onChange={(e) =>
                  onUpdateObject(shp.id, { text: e.target.value })
                }
                onBlur={onEndEdit}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === 'Escape') onEndEdit();
                }}
                onPointerDown={(e) => e.stopPropagation()}
                className="pointer-events-auto w-full text-center text-xs font-semibold bg-white/90 rounded px-1.5 py-0.5 focus:outline-none"
                style={{ color: shp.textColor || '#17261E' }}
              />
            ) : (
              shp.text && (
                <span
                  className="text-xs sm:text-sm font-semibold px-1 leading-tight break-words"
                  style={{ color: shp.textColor || '#17261E' }}
                >
                  {shp.text}
                </span>
              )
            )}
          </div>
        )}
      </div>
    );
  };

  const renderArrow = (arr: ArrowObject) => {
    const markerIdStart = `arrow-start-${arr.id}`;
    const markerIdEnd = `arrow-end-${arr.id}`;
    const scaleX = arr.flipX ? -1 : 1;
    const scaleY = arr.flipY ? -1 : 1;
    const curve = arr.curveAmount ?? -28;
    const sw = arr.strokeWidth;

    return (
      <svg
        viewBox="0 0 100 60"
        preserveAspectRatio="none"
        className="w-full h-full overflow-visible"
        style={{
          transform: `scale(${scaleX}, ${scaleY})`,
        }}
      >
        <defs>
          <marker
            id={markerIdEnd}
            markerWidth="8"
            markerHeight="8"
            refX="6"
            refY="4"
            orient="auto"
          >
            <path d="M0,1 L7,4 L0,7 Z" fill={arr.color} />
          </marker>
          <marker
            id={markerIdStart}
            markerWidth="8"
            markerHeight="8"
            refX="2"
            refY="4"
            orient="auto"
          >
            <path d="M8,1 L1,4 L8,7 Z" fill={arr.color} />
          </marker>
        </defs>

        {arr.arrowKind === 'straight' && (
          <line
            x1="6"
            y1="30"
            x2="90"
            y2="30"
            stroke={arr.color}
            strokeWidth={sw}
            strokeLinecap="round"
            markerEnd={`url(#${markerIdEnd})`}
            vectorEffect="non-scaling-stroke"
          />
        )}

        {arr.arrowKind === 'double-headed' && (
          <line
            x1="10"
            y1="30"
            x2="90"
            y2="30"
            stroke={arr.color}
            strokeWidth={sw}
            strokeLinecap="round"
            markerStart={`url(#${markerIdStart})`}
            markerEnd={`url(#${markerIdEnd})`}
            vectorEffect="non-scaling-stroke"
          />
        )}

        {arr.arrowKind === 'dotted' && (
          <line
            x1="6"
            y1="30"
            x2="90"
            y2="30"
            stroke={arr.color}
            strokeWidth={sw}
            strokeDasharray="5 5"
            strokeLinecap="round"
            markerEnd={`url(#${markerIdEnd})`}
            vectorEffect="non-scaling-stroke"
          />
        )}

        {arr.arrowKind === 'connector' && (
          <>
            <line
              x1="8"
              y1="30"
              x2="92"
              y2="30"
              stroke={arr.color}
              strokeWidth={sw}
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
            <circle cx="8" cy="30" r="3.5" fill={arr.color} />
            <circle cx="92" cy="30" r="3.5" fill={arr.color} />
          </>
        )}

        {arr.arrowKind === 'curved' && (
          <path
            d={`M 8 38 Q 50 ${38 + curve} 90 38`}
            fill="none"
            stroke={arr.color}
            strokeWidth={sw}
            strokeLinecap="round"
            markerEnd={`url(#${markerIdEnd})`}
            vectorEffect="non-scaling-stroke"
          />
        )}
      </svg>
    );
  };

  const renderImage = (img: ImageObject) => {
    const clipRadius =
      img.cropPreset === 'circle'
        ? '9999px'
        : img.cropPreset === 'rounded'
        ? '20px'
        : `${img.borderRadius}px`;

    return (
      <div
        className="w-full h-full overflow-hidden bg-white flex items-center justify-center"
        style={{
          borderRadius: clipRadius,
          border:
            img.borderWidth > 0
              ? `${img.borderWidth}px solid ${img.borderColor}`
              : 'none',
          boxShadow: img.shadow
            ? '0 10px 24px -6px rgba(22, 66, 50, 0.22)'
            : 'none',
        }}
      >
        {!imgError ? (
          <img
            src={img.src}
            alt={img.alt}
            referrerPolicy="no-referrer"
            draggable={false}
            onError={() => setImgError(true)}
            className="w-full h-full object-cover select-none pointer-events-none"
            style={{
              objectPosition: `${img.objectPositionX}% ${img.objectPositionY}%`,
              transform: `scale(${img.zoomScale})`,
            }}
          />
        ) : (
          <div className="w-full h-full bg-[#F3EFE4] flex flex-col items-center justify-center p-3 text-center">
            <span className="text-xs font-semibold text-[#B92B27]">
              Image could not load
            </span>
            <span className="text-[11px] text-[#5C6F63] mt-1">
              Check the URL or upload a file from your device.
            </span>
          </div>
        )}
      </div>
    );
  };

  const renderInner = () => {
    switch (obj.type) {
      case 'venn-circle':
        return renderVennCircle(obj);
      case 'text':
        return renderText(obj);
      case 'sticker':
        return renderSticker(obj);
      case 'shape':
        return renderShape(obj);
      case 'arrow':
        return renderArrow(obj);
      case 'image':
        return renderImage(obj);
    }
  };

  return (
    <div
      data-canvas-object-id={obj.id}
      onPointerDown={(e) => onPointerDownMove(e, obj)}
      style={{
        position: 'absolute',
        left: `${obj.x}px`,
        top: `${obj.y}px`,
        width: `${obj.width}px`,
        height: `${obj.height}px`,
        transform: `rotate(${obj.rotation}deg)`,
        zIndex: obj.zIndex,
        opacity: obj.opacity,
        touchAction: 'none',
      }}
      className={`group ${
        obj.locked ? 'cursor-default' : 'cursor-move'
      } select-none`}
    >
      {renderInner()}

      {/* Selection Overlay & Handles */}
      {showHandles && (
        <div
          className={`absolute inset-0 pointer-events-none border-2 ${
            obj.locked
              ? 'border-[#C9942D] border-dashed'
              : 'border-[#164232]'
          } ${obj.type === 'venn-circle' ? 'rounded-full' : 'rounded-sm'}`}
        >
          {/* Lock badge */}
          {obj.locked && (
            <div className="absolute -top-3 -right-3 w-6 h-6 rounded-full bg-[#C9942D] text-[#17261E] flex items-center justify-center shadow-sm">
              <Lock className="w-3.5 h-3.5" />
            </div>
          )}

          {/* Quick Edit touch button for text/shapes/circles */}
          {!obj.locked &&
            (obj.type === 'text' ||
              obj.type === 'venn-circle' ||
              (obj.type === 'shape' &&
                obj.shapeKind !== 'line' &&
                obj.shapeKind !== 'dotted-line')) &&
            !isEditing && (
              <button
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  onStartEdit(obj.id);
                }}
                title="Edit text"
                className="pointer-events-auto absolute -top-9 right-0 px-2.5 py-1 rounded-lg bg-[#164232] text-white text-[11px] font-semibold flex items-center gap-1 shadow-sm hover:bg-[#1E5631] cursor-pointer"
              >
                <Pencil className="w-3 h-3" />
                <span>Edit</span>
              </button>
            )}

          {!obj.locked && (
            <>
              {/* Rotate Handle */}
              <div
                onPointerDown={(e) => onPointerDownRotate(e, obj)}
                title="Drag to rotate"
                style={{ touchAction: 'none' }}
                className="pointer-events-auto absolute -top-8 left-1/2 -translate-x-1/2 w-6 h-6 rounded-full bg-white border-2 border-[#164232] text-[#164232] flex items-center justify-center shadow-sm cursor-grab active:cursor-grabbing hover:bg-[#164232] hover:text-white transition-colors"
              >
                <RotateCw className="w-3 h-3" />
              </div>

              {/* Corner Resize Handles */}
              {(
                [
                  { id: 'nw', cls: '-top-2 -left-2 cursor-nwse-resize' },
                  { id: 'ne', cls: '-top-2 -right-2 cursor-nesw-resize' },
                  { id: 'sw', cls: '-bottom-2 -left-2 cursor-nesw-resize' },
                  { id: 'se', cls: '-bottom-2 -right-2 cursor-nwse-resize' },
                ] as const
              ).map((h) => (
                <div
                  key={h.id}
                  onPointerDown={(e) => onPointerDownResize(e, obj, h.id)}
                  style={{ touchAction: 'none' }}
                  className={`pointer-events-auto absolute ${h.cls} w-4 h-4 rounded-full bg-white border-2 border-[#164232] shadow-sm`}
                />
              ))}

              {/* Side width handles for text/shapes */}
              {obj.type !== 'venn-circle' && (
                <>
                  <div
                    onPointerDown={(e) => onPointerDownResize(e, obj, 'w')}
                    style={{ touchAction: 'none' }}
                    className="pointer-events-auto absolute top-1/2 -translate-y-1/2 -left-2 w-3 h-6 rounded-full bg-white border-2 border-[#164232] cursor-ew-resize shadow-xs"
                  />
                  <div
                    onPointerDown={(e) => onPointerDownResize(e, obj, 'e')}
                    style={{ touchAction: 'none' }}
                    className="pointer-events-auto absolute top-1/2 -translate-y-1/2 -right-2 w-3 h-6 rounded-full bg-white border-2 border-[#164232] cursor-ew-resize shadow-xs"
                  />
                </>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
};
