import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { CANVAS_HEIGHT, CANVAS_WIDTH } from '../data/templates';
import { VennPage } from '../types/vennify';
import { CanvasStage } from './CanvasStage';

interface PageSidebarProps {
  pages: VennPage[];
  activePageId: string;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onSelectPage: (id: string) => void;
  onAddPage: () => void;
  onDuplicatePage: (id: string) => void;
  onDeletePage: (id: string) => void;
  onRenamePage: (id: string, name: string) => void;
  onReorderPage: (fromIndex: number, toIndex: number) => void;
}

export const PageSidebar: React.FC<PageSidebarProps> = ({
  pages,
  activePageId,
  mobileOpen,
  onCloseMobile,
  onSelectPage,
  onAddPage,
  onDuplicatePage,
  onDeletePage,
  onRenamePage,
  onReorderPage,
}) => {
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState('');
  const [dragIdx, setDragIdx] = useState<number | null>(null);

  const thumbScale = 166 / CANVAS_WIDTH;
  const thumbHeight = Math.round(CANVAS_HEIGHT * thumbScale);

  const startRename = (page: VennPage) => {
    setRenamingId(page.id);
    setRenameDraft(page.name);
  };

  const commitRename = () => {
    if (renamingId && renameDraft.trim()) {
      onRenamePage(renamingId, renameDraft.trim());
    }
    setRenamingId(null);
  };

  const noop = () => {};

  const content = (
    <div className="flex flex-col h-full bg-[#FBF8F1]">
      <div className="px-3.5 py-3 border-b border-[#164232]/12 bg-white flex items-center justify-between">
        <div>
          <h2 className="font-display text-sm font-bold text-[#164232]">
            Pages ({pages.length})
          </h2>
          <p className="text-[11px] text-[#5C6F63]">
            Independent Venn activities
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onAddPage}
            title="Add new page"
            className="px-2.5 py-1.5 rounded-lg bg-[#164232] text-white text-xs font-semibold hover:bg-[#1E5631] flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New</span>
          </button>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close pages panel"
            className="lg:hidden p-1.5 rounded-lg border border-[#164232]/15 text-[#164232]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto studio-scroll p-3 space-y-3">
        {pages.map((p, index) => {
          const isActive = p.id === activePageId;
          return (
            <div
              key={p.id}
              draggable
              onDragStart={() => setDragIdx(index)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (dragIdx !== null && dragIdx !== index) {
                  onReorderPage(dragIdx, index);
                }
                setDragIdx(null);
              }}
              className={`rounded-xl border transition-all bg-white overflow-hidden ${
                isActive
                  ? 'border-[#164232] ring-2 ring-[#164232]/20 shadow-sm'
                  : 'border-[#164232]/15 hover:border-[#164232]/40'
              }`}
            >
              {/* Thumbnail */}
              <button
                type="button"
                onClick={() => {
                  onSelectPage(p.id);
                  onCloseMobile();
                }}
                className="w-full p-2 pb-1.5 flex flex-col items-center cursor-pointer"
              >
                <div
                  style={{
                    width: '166px',
                    height: `${thumbHeight}px`,
                  }}
                  className="relative rounded-lg overflow-hidden border border-black/10 bg-[#FBF8F1] pointer-events-none"
                >
                  <CanvasStage
                    page={p}
                    zoom={thumbScale}
                    selectedIds={[]}
                    editingId={null}
                    previewMode
                    onSelectIds={noop}
                    onStartEdit={noop}
                    onUpdateObject={noop}
                    onCommitObjectsSnapshot={noop}
                    onUpdatePageMeta={noop}
                    onUpdateSummary={noop}
                  />
                </div>
              </button>

              {/* Page Footer & Controls */}
              <div className="px-2.5 py-2 border-t border-[#164232]/10 bg-[#FBF8F1]/60 space-y-1.5">
                {renamingId === p.id ? (
                  <div className="flex items-center gap-1">
                    <input
                      type="text"
                      autoFocus
                      value={renameDraft}
                      onChange={(e) => setRenameDraft(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') commitRename();
                        if (e.key === 'Escape') setRenamingId(null);
                      }}
                      className="flex-1 min-w-0 px-2 py-0.5 rounded border border-[#164232]/30 text-xs bg-white focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={commitRename}
                      className="p-1 rounded bg-[#164232] text-white cursor-pointer"
                    >
                      <Check className="w-3 h-3" />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        onSelectPage(p.id);
                        onCloseMobile();
                      }}
                      className="text-left text-xs font-semibold text-[#164232] truncate flex-1 cursor-pointer"
                    >
                      {index + 1}. {p.name}
                    </button>
                    <button
                      type="button"
                      onClick={() => startRename(p)}
                      title="Rename page"
                      className="p-1 rounded text-[#5C6F63] hover:text-[#164232] hover:bg-white cursor-pointer"
                    >
                      <Pencil className="w-3 h-3" />
                    </button>
                  </div>
                )}

                <div className="flex items-center justify-between gap-1 pt-0.5">
                  <div className="flex items-center gap-0.5">
                    <button
                      type="button"
                      disabled={index === 0}
                      onClick={() => onReorderPage(index, index - 1)}
                      title="Move up"
                      className="p-1 rounded text-[#4A5E52] hover:bg-white disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                    >
                      <ArrowUp className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      disabled={index === pages.length - 1}
                      onClick={() => onReorderPage(index, index + 1)}
                      title="Move down"
                      className="p-1 rounded text-[#4A5E52] hover:bg-white disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                    >
                      <ArrowDown className="w-3 h-3" />
                    </button>
                  </div>

                  <div className="flex items-center gap-0.5">
                    <button
                      type="button"
                      onClick={() => onDuplicatePage(p.id)}
                      title="Duplicate page"
                      className="p-1 rounded text-[#164232] hover:bg-white cursor-pointer"
                    >
                      <Copy className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      disabled={pages.length <= 1}
                      onClick={() => onDeletePage(p.id)}
                      title={
                        pages.length <= 1
                          ? 'At least 1 page is required'
                          : 'Delete page'
                      }
                      className="p-1 rounded text-[#B92B27] hover:bg-white disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:block w-[210px] shrink-0 border-r border-[#164232]/12 h-full overflow-hidden no-print">
        {content}
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex no-print">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 w-[240px] max-w-[82vw] h-full shadow-2xl">
            {content}
          </div>
        </div>
      )}
    </>
  );
};
