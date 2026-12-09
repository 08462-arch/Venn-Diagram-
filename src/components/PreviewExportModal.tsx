import React, { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  Printer,
  X,
} from 'lucide-react';
import { CANVAS_HEIGHT, CANVAS_WIDTH } from '../data/templates';
import { VennProject } from '../types/vennify';
import { CanvasStage } from './CanvasStage';

interface PreviewExportModalProps {
  isOpen: boolean;
  project: VennProject;
  initialPageIndex: number;
  exportingAction: 'png' | 'pdf' | null;
  onClose: () => void;
  onExportPng: (pageIndex: number) => void;
  onExportPdf: () => void;
  onPrint: () => void;
}

export const PreviewExportModal: React.FC<PreviewExportModalProps> = ({
  isOpen,
  project,
  initialPageIndex,
  exportingAction,
  onClose,
  onExportPng,
  onExportPdf,
  onPrint,
}) => {
  const [idx, setIdx] = useState(initialPageIndex);

  if (!isOpen) return null;

  const safeIdx = Math.min(idx, Math.max(0, project.pages.length - 1));
  const currentPage = project.pages[safeIdx];
  const noop = () => {};

  // Fit preview cleanly inside modal
  const previewScale =
    typeof window !== 'undefined'
      ? Math.min(0.68, (window.innerWidth - 90) / CANVAS_WIDTH)
      : 0.62;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="preview-modal-title"
    >
      <div className="w-full max-w-5xl max-h-[92vh] rounded-2xl bg-[#FBF8F1] border border-[#164232]/20 shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 py-3.5 bg-white border-b border-[#164232]/12 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2
              id="preview-modal-title"
              className="font-display text-lg font-bold text-[#164232]"
            >
              Preview &amp; Export · {project.title}
            </h2>
            <p className="text-xs text-[#4A5E52]">
              Page {safeIdx + 1} of {project.pages.length} · {currentPage.name}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={exportingAction !== null}
              onClick={() => onExportPng(safeIdx)}
              className="px-3.5 py-2 rounded-xl border border-[#164232]/20 bg-white text-xs font-semibold text-[#164232] hover:bg-[#F3EFE4] flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Download className="w-3.5 h-3.5" />
              <span>
                {exportingAction === 'png' ? 'Exporting PNG...' : 'Download PNG'}
              </span>
            </button>

            <button
              type="button"
              disabled={exportingAction !== null}
              onClick={onExportPdf}
              className="px-3.5 py-2 rounded-xl bg-[#164232] text-white text-xs font-semibold hover:bg-[#1E5631] flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>
                {exportingAction === 'pdf'
                  ? 'Building PDF...'
                  : 'Download Multi-Page PDF'}
              </span>
            </button>

            <button
              type="button"
              onClick={onPrint}
              className="px-3.5 py-2 rounded-xl border border-[#164232]/20 bg-white text-xs font-semibold text-[#164232] hover:bg-[#F3EFE4] flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close preview"
              className="w-9 h-9 rounded-xl border border-[#164232]/15 flex items-center justify-center text-[#164232] hover:bg-[#F3EFE4] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Canvas Preview Stage */}
        <div className="flex-1 overflow-auto studio-scroll p-4 sm:p-6 flex flex-col items-center justify-center bg-[#EFECE3]">
          <div
            style={{
              width: `${CANVAS_WIDTH * previewScale}px`,
              height: `${CANVAS_HEIGHT * previewScale}px`,
            }}
            className="relative shrink-0"
          >
            <CanvasStage
              page={currentPage}
              zoom={previewScale}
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
        </div>

        {/* Multi-page pagination */}
        {project.pages.length > 1 && (
          <div className="px-5 py-3 bg-white border-t border-[#164232]/12 flex items-center justify-center gap-4">
            <button
              type="button"
              disabled={safeIdx === 0}
              onClick={() => setIdx((v) => Math.max(0, v - 1))}
              className="px-3 py-1.5 rounded-lg border border-[#164232]/20 text-xs font-semibold text-[#164232] disabled:opacity-35 flex items-center gap-1 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Previous</span>
            </button>
            <span className="text-xs font-semibold text-[#164232] tabular-nums">
              {safeIdx + 1} / {project.pages.length}
            </span>
            <button
              type="button"
              disabled={safeIdx === project.pages.length - 1}
              onClick={() =>
                setIdx((v) => Math.min(project.pages.length - 1, v + 1))
              }
              className="px-3 py-1.5 rounded-lg border border-[#164232]/20 text-xs font-semibold text-[#164232] disabled:opacity-35 flex items-center gap-1 cursor-pointer"
            >
              <span>Next</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
