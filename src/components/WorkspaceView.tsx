import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Check,
  ClipboardPaste,
  Copy,
  Download,
  Eraser,
  Eye,
  FileText,
  Home,
  Layers,
  Maximize2,
  Minimize2,
  QrCode,
  Redo2,
  Save,
  Trash2,
  Undo2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  createBlankPage,
  createDefaultVennCircles,
  makeId,
} from '../data/templates';
import {
  ArrowKind,
  CanvasObject,
  PageBackground,
  ShapeKind,
  SummarySection,
  ToolTab,
  VennPage,
  VennProject,
  VocabItem,
} from '../types/vennify';
import {
  exportElementsToMultiPagePdf,
  exportElementToPng,
} from '../utils/exportTools';
import { CanvasStage } from './CanvasStage';
import { PageSidebar } from './PageSidebar';
import { PreviewExportModal } from './PreviewExportModal';
import { RightToolbar } from './RightToolbar';

interface WorkspaceViewProps {
  project: VennProject;
  lastSavedAt: string | null;
  saveError: string | null;
  customVocab: VocabItem[];
  onChangeProject: (project: VennProject) => void;
  onManualSave: () => void;
  onBackHome: () => void;
  onOpenQrModal: () => void;
  onAddCustomVocab: (item: VocabItem) => void;
  onDeleteCustomVocab: (id: string) => void;
}

export const WorkspaceView: React.FC<WorkspaceViewProps> = ({
  project,
  lastSavedAt,
  saveError,
  customVocab,
  onChangeProject,
  onManualSave,
  onBackHome,
  onOpenQrModal,
  onAddCustomVocab,
  onDeleteCustomVocab,
}) => {
  const [activePageId, setActivePageId] = useState<string>(
    project.pages[0]?.id || ''
  );
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<ToolTab>('wordbank');
  const [mobilePagesOpen, setMobilePagesOpen] = useState(false);
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);

  // Undo / Redo stacks of pages arrays
  const [past, setPast] = useState<VennPage[][]>([]);
  const [future, setFuture] = useState<VennPage[][]>([]);
  const clipboardRef = useRef<CanvasObject[]>([]);

  // Zoom & Viewport
  const [zoom, setZoom] = useState<number>(0.72);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const viewportRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  // Modals & Toasts
  const [previewOpen, setPreviewOpen] = useState(false);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [exportingAction, setExportingAction] = useState<'png' | 'pdf' | null>(
    null
  );
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [justSaved, setJustSaved] = useState(false);

  // Export offscreen refs
  const exportPageRefs = useRef<(HTMLDivElement | null)[]>([]);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 3000);
  }, []);

  // Ensure activePageId always points to a valid page
  const activePageIndex = useMemo(() => {
    const idx = project.pages.findIndex((p) => p.id === activePageId);
    return idx >= 0 ? idx : 0;
  }, [project.pages, activePageId]);

  const activePage = project.pages[activePageIndex] || project.pages[0];

  const selectedObjects = useMemo(
    () => activePage.objects.filter((o) => selectedIds.includes(o.id)),
    [activePage.objects, selectedIds]
  );

  // Fit canvas to available viewport
  const fitToScreen = useCallback(() => {
    const container = viewportRef.current;
    if (!container) return;
    const padX = window.innerWidth < 640 ? 24 : 56;
    const padY = window.innerWidth < 640 ? 28 : 48;
    const availW = Math.max(280, container.clientWidth - padX);
    const availH = Math.max(240, container.clientHeight - padY);
    const nextZoom = Math.min(availW / CANVAS_WIDTH, availH / CANVAS_HEIGHT, 1.15);
    setZoom(Math.max(0.24, Number(nextZoom.toFixed(2))));
  }, []);

  useEffect(() => {
    fitToScreen();
    const onResize = () => fitToScreen();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [fitToScreen]);

  // History helper
  const commitPagesChange = useCallback(
    (nextPages: VennPage[], recordHistory = true) => {
      if (recordHistory) {
        setPast((prev) => [...prev.slice(-34), project.pages]);
        setFuture([]);
      }
      onChangeProject({
        ...project,
        pages: nextPages,
      });
    },
    [onChangeProject, project]
  );

  const updateActivePage = useCallback(
    (updater: (p: VennPage) => VennPage, recordHistory = true) => {
      const nextPages = project.pages.map((p) =>
        p.id === activePage.id ? updater(p) : p
      );
      commitPagesChange(nextPages, recordHistory);
    },
    [activePage.id, commitPagesChange, project.pages]
  );

  const handleUndo = useCallback(() => {
    if (past.length === 0) return;
    const previous = past[past.length - 1];
    setPast((prev) => prev.slice(0, -1));
    setFuture((prev) => [project.pages, ...prev]);
    onChangeProject({ ...project, pages: previous });
    setSelectedIds([]);
    setEditingId(null);
  }, [onChangeProject, past, project]);

  const handleRedo = useCallback(() => {
    if (future.length === 0) return;
    const next = future[0];
    setFuture((prev) => prev.slice(1));
    setPast((prev) => [...prev, project.pages]);
    onChangeProject({ ...project, pages: next });
    setSelectedIds([]);
    setEditingId(null);
  }, [future, onChangeProject, project]);

  // Update object
  const handleUpdateObject = useCallback(
    (id: string, patch: Partial<CanvasObject>, pushHistory = true) => {
      updateActivePage(
        (page) => ({
          ...page,
          objects: page.objects.map((o) =>
            o.id === id ? ({ ...o, ...patch } as CanvasObject) : o
          ),
        }),
        pushHistory
      );
    },
    [updateActivePage]
  );

  const handleCommitObjectsSnapshot = useCallback(() => {
    setPast((prev) => [...prev.slice(-34), project.pages]);
    setFuture([]);
  }, [project.pages]);

  const nextZIndex = useCallback(() => {
    const maxZ = activePage.objects.reduce(
      (max, o) => Math.max(max, o.zIndex),
      10
    );
    return maxZ + 1;
  }, [activePage.objects]);

  // Object Creation Handlers
  const handleAddText = (
    preset: 'subject-a' | 'both' | 'subject-b' | 'heading' | 'handwriting'
  ) => {
    const id = makeId('txt');
    let obj: CanvasObject;
    if (preset === 'subject-a') {
      obj = {
        id,
        type: 'text',
        x: 240,
        y: 340,
        width: 240,
        height: 95,
        rotation: 0,
        zIndex: nextZIndex(),
        locked: false,
        opacity: 1,
        text: '• Difference for Subject A',
        fontFamily: 'Plus Jakarta Sans',
        fontSize: 16,
        color: '#17261E',
        align: 'left',
        bold: false,
        italic: false,
        underline: false,
        backgroundColor: '#FFFFFF',
        backgroundOpacity: 0.9,
        borderColor: '#1E5631',
        borderRadius: 12,
        padding: 12,
        sectionTag: 'subject-a',
      };
    } else if (preset === 'both') {
      obj = {
        id,
        type: 'text',
        x: 495,
        y: 350,
        width: 210,
        height: 95,
        rotation: 0,
        zIndex: nextZIndex(),
        locked: false,
        opacity: 1,
        text: '• Shared similarity',
        fontFamily: 'Plus Jakarta Sans',
        fontSize: 15,
        color: '#4B3308',
        align: 'center',
        bold: false,
        italic: false,
        underline: false,
        backgroundColor: '#FEF7E6',
        backgroundOpacity: 0.95,
        borderColor: '#C9942D',
        borderRadius: 12,
        padding: 12,
        sectionTag: 'both',
      };
    } else if (preset === 'subject-b') {
      obj = {
        id,
        type: 'text',
        x: 720,
        y: 340,
        width: 240,
        height: 95,
        rotation: 0,
        zIndex: nextZIndex(),
        locked: false,
        opacity: 1,
        text: '• Difference for Subject B',
        fontFamily: 'Plus Jakarta Sans',
        fontSize: 16,
        color: '#17261E',
        align: 'left',
        bold: false,
        italic: false,
        underline: false,
        backgroundColor: '#FFFFFF',
        backgroundOpacity: 0.9,
        borderColor: '#B92B27',
        borderRadius: 12,
        padding: 12,
        sectionTag: 'subject-b',
      };
    } else if (preset === 'heading') {
      obj = {
        id,
        type: 'text',
        x: 430,
        y: 110,
        width: 340,
        height: 60,
        rotation: 0,
        zIndex: nextZIndex(),
        locked: false,
        opacity: 1,
        text: 'Key Heading',
        fontFamily: 'Bricolage Grotesque',
        fontSize: 26,
        color: '#164232',
        align: 'center',
        bold: true,
        italic: false,
        underline: false,
        backgroundColor: 'transparent',
        backgroundOpacity: 0,
        borderColor: 'transparent',
        borderRadius: 8,
        padding: 6,
      };
    } else {
      obj = {
        id,
        type: 'text',
        x: 470,
        y: 420,
        width: 260,
        height: 90,
        rotation: -2,
        zIndex: nextZIndex(),
        locked: false,
        opacity: 1,
        text: 'Remember to use linking words!',
        fontFamily: 'Patrick Hand',
        fontSize: 22,
        color: '#B92B27',
        align: 'center',
        bold: false,
        italic: false,
        underline: false,
        backgroundColor: '#FFFDF6',
        backgroundOpacity: 0.92,
        borderColor: '#C9942D',
        borderRadius: 10,
        padding: 10,
      };
    }

    updateActivePage((p) => ({ ...p, objects: [...p.objects, obj] }));
    setSelectedIds([id]);
    setActiveTab('properties');
  };

  const handleAddSticker = (
    stk: { id: string; label: string; emoji?: string },
    dropX?: number,
    dropY?: number
  ) => {
    const id = makeId('stk');
    const obj: CanvasObject = {
      id,
      type: 'sticker',
      stickerId: stk.id,
      label: stk.label,
      emoji: stk.emoji,
      x: dropX !== undefined ? Math.max(20, dropX - 36) : 560,
      y: dropY !== undefined ? Math.max(85, dropY - 36) : 290,
      width: 76,
      height: 76,
      rotation: 0,
      zIndex: nextZIndex(),
      locked: false,
      opacity: 1,
    };
    updateActivePage((p) => ({ ...p, objects: [...p.objects, obj] }));
    setSelectedIds([id]);
  };

  const handleAddShape = (kind: ShapeKind) => {
    const id = makeId('shp');
    const isLine = kind === 'line' || kind === 'dotted-line';
    const obj: CanvasObject = {
      id,
      type: 'shape',
      shapeKind: kind,
      x: 520,
      y: 280,
      width: kind === 'rectangle' || kind === 'ribbon' || isLine ? 190 : 120,
      height: isLine ? 36 : kind === 'ribbon' ? 76 : 120,
      rotation: 0,
      zIndex: nextZIndex(),
      locked: false,
      opacity: 1,
      fillColor: kind === 'heart' ? '#B92B27' : kind === 'star' ? '#C9942D' : '#1E5631',
      fillOpacity: isLine || kind === 'frame' ? 0 : 0.18,
      strokeColor: kind === 'heart' ? '#B92B27' : '#164232',
      strokeWidth: 3,
      text: '',
      textColor: '#17261E',
    };
    updateActivePage((p) => ({ ...p, objects: [...p.objects, obj] }));
    setSelectedIds([id]);
    setActiveTab('properties');
  };

  const handleAddArrow = (kind: ArrowKind, color = '#164232') => {
    const id = makeId('arr');
    const obj: CanvasObject = {
      id,
      type: 'arrow',
      arrowKind: kind,
      x: 510,
      y: 290,
      width: 180,
      height: kind === 'curved' ? 90 : 54,
      rotation: 0,
      zIndex: nextZIndex(),
      locked: false,
      opacity: 1,
      color,
      strokeWidth: 4,
      curveAmount: -28,
    };
    updateActivePage((p) => ({ ...p, objects: [...p.objects, obj] }));
    setSelectedIds([id]);
    setActiveTab('properties');
  };

  const handleAddImage = (src: string, alt: string, isGif: boolean) => {
    const id = makeId('img');
    const obj: CanvasObject = {
      id,
      type: 'image',
      src,
      alt,
      isGif,
      x: 470,
      y: 240,
      width: 240,
      height: 180,
      rotation: 0,
      zIndex: nextZIndex(),
      locked: false,
      opacity: 1,
      borderColor: '#FFFFFF',
      borderWidth: 4,
      borderRadius: 14,
      shadow: true,
      cropPreset: 'rounded',
      objectPositionX: 50,
      objectPositionY: 50,
      zoomScale: 1,
    };
    updateActivePage((p) => ({ ...p, objects: [...p.objects, obj] }));
    setSelectedIds([id]);
    setActiveTab('properties');
    showToast(isGif ? 'Animated GIF added to canvas' : 'Image added to canvas');
  };

  const handleInsertPhraseToCanvas = (
    phrase: string,
    category: 'similarity' | 'difference',
    dropX?: number,
    dropY?: number
  ) => {
    const clean = phrase.replace(/…/g, '...').trim();
    const id = makeId('txt');
    const isSim = category === 'similarity';
    const obj: CanvasObject = {
      id,
      type: 'text',
      x: dropX !== undefined ? Math.max(20, dropX - 105) : isSim ? 495 : 260,
      y: dropY !== undefined ? Math.max(85, dropY - 40) : 390,
      width: 220,
      height: 84,
      rotation: 0,
      zIndex: nextZIndex(),
      locked: false,
      opacity: 1,
      text: `${clean} `,
      fontFamily: 'Plus Jakarta Sans',
      fontSize: 16,
      color: isSim ? '#4B3308' : '#17261E',
      align: 'left',
      bold: false,
      italic: false,
      underline: false,
      backgroundColor: isSim ? '#FEF7E6' : '#FFFFFF',
      backgroundOpacity: 0.94,
      borderColor: isSim ? '#C9942D' : '#B92B27',
      borderRadius: 12,
      padding: 12,
    };
    updateActivePage((p) => ({ ...p, objects: [...p.objects, obj] }));
    setSelectedIds([id]);
    setEditingId(id);
  };

  const handleInsertPhraseToSummary = (phrase: string) => {
    const clean = phrase.replace(/…/g, '').trim();
    const cur = activePage.summary.text;
    const sep = cur && !cur.endsWith(' ') && !cur.endsWith('\n') ? ' ' : '';
    updateActivePage((p) => ({
      ...p,
      summary: {
        ...p.summary,
        visible: true,
        text: `${cur}${sep}${clean} `,
      },
    }));
    showToast(`Added "${clean}" to Summary`);
  };

  // Selection / Productivity Actions
  const handleDuplicateSelected = useCallback(() => {
    if (selectedIds.length === 0) return;
    let z = nextZIndex();
    const clones: CanvasObject[] = activePage.objects
      .filter((o) => selectedIds.includes(o.id))
      .map((o) => ({
        ...o,
        id: makeId(o.type),
        x: o.x + 24,
        y: o.y + 24,
        zIndex: z++,
        locked: false,
      }));
    updateActivePage((p) => ({ ...p, objects: [...p.objects, ...clones] }));
    setSelectedIds(clones.map((c) => c.id));
  }, [activePage.objects, nextZIndex, selectedIds, updateActivePage]);

  const handleCopy = useCallback(() => {
    if (selectedObjects.length === 0) return;
    clipboardRef.current = selectedObjects.map((o) => ({ ...o }));
    showToast(`Copied ${selectedObjects.length} item(s)`);
  }, [selectedObjects, showToast]);

  const handlePaste = useCallback(() => {
    if (clipboardRef.current.length === 0) return;
    let z = nextZIndex();
    const pasted = clipboardRef.current.map((o) => ({
      ...o,
      id: makeId(o.type),
      x: o.x + 28,
      y: o.y + 28,
      zIndex: z++,
      locked: false,
    }));
    clipboardRef.current = pasted.map((o) => ({ ...o }));
    updateActivePage((p) => ({ ...p, objects: [...p.objects, ...pasted] }));
    setSelectedIds(pasted.map((o) => o.id));
  }, [nextZIndex, updateActivePage]);

  const handleDeleteSelected = useCallback(() => {
    if (selectedIds.length === 0) return;
    updateActivePage((p) => ({
      ...p,
      objects: p.objects.filter((o) => !selectedIds.includes(o.id)),
    }));
    setSelectedIds([]);
    setEditingId(null);
  }, [selectedIds, updateActivePage]);

  const handleSelectAll = useCallback(() => {
    setSelectedIds(activePage.objects.map((o) => o.id));
  }, [activePage.objects]);

  const handleBringForward = () => {
    if (selectedIds.length === 0) return;
    const maxZ = activePage.objects.reduce((m, o) => Math.max(m, o.zIndex), 1);
    updateActivePage((p) => ({
      ...p,
      objects: p.objects.map((o) =>
        selectedIds.includes(o.id) ? { ...o, zIndex: maxZ + 1 } : o
      ),
    }));
  };

  const handleSendBackward = () => {
    if (selectedIds.length === 0) return;
    const minZ = activePage.objects.reduce((m, o) => Math.min(m, o.zIndex), 1);
    updateActivePage((p) => ({
      ...p,
      objects: p.objects.map((o) =>
        selectedIds.includes(o.id)
          ? { ...o, zIndex: Math.max(0, minZ - 1) }
          : o
      ),
    }));
  };

  const handleToggleLockSelected = () => {
    if (selectedIds.length === 0) return;
    const anyUnlocked = selectedObjects.some((o) => !o.locked);
    updateActivePage((p) => ({
      ...p,
      objects: p.objects.map((o) =>
        selectedIds.includes(o.id) ? { ...o, locked: anyUnlocked } : o
      ),
    }));
  };

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if (isTyping) return;

      const cmd = e.metaKey || e.ctrlKey;
      if (cmd && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
      } else if (cmd && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        handleRedo();
      } else if (cmd && e.key.toLowerCase() === 'c') {
        e.preventDefault();
        handleCopy();
      } else if (cmd && e.key.toLowerCase() === 'v') {
        e.preventDefault();
        handlePaste();
      } else if (cmd && e.key.toLowerCase() === 'd') {
        e.preventDefault();
        handleDuplicateSelected();
      } else if (cmd && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        handleSelectAll();
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        if (selectedIds.length > 0) {
          e.preventDefault();
          handleDeleteSelected();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    handleCopy,
    handleDeleteSelected,
    handleDuplicateSelected,
    handlePaste,
    handleRedo,
    handleSelectAll,
    handleUndo,
    selectedIds.length,
  ]);

  // Page Management
  const handleAddPage = () => {
    const newPage = createBlankPage(
      project.pages.length + 1,
      'Subject A',
      'Subject B',
      activePage.groupName,
      activePage.studentNames
    );
    commitPagesChange([...project.pages, newPage]);
    setActivePageId(newPage.id);
    setSelectedIds([]);
  };

  const handleDuplicatePage = (id: string) => {
    const idx = project.pages.findIndex((p) => p.id === id);
    if (idx < 0) return;
    const src = project.pages[idx];
    const cloned: VennPage = {
      ...src,
      id: makeId('page'),
      name: `${src.name} (Copy)`,
      objects: src.objects.map((o) => ({ ...o, id: makeId(o.type) })),
      summary: { ...src.summary },
      background: { ...src.background },
    };
    const next = [...project.pages];
    next.splice(idx + 1, 0, cloned);
    commitPagesChange(next);
    setActivePageId(cloned.id);
  };

  const handleDeletePage = (id: string) => {
    if (project.pages.length <= 1) return;
    const next = project.pages.filter((p) => p.id !== id);
    commitPagesChange(next);
    if (activePageId === id) {
      setActivePageId(next[0].id);
    }
    setSelectedIds([]);
  };

  const handleRenamePage = (id: string, name: string) => {
    commitPagesChange(
      project.pages.map((p) => (p.id === id ? { ...p, name } : p))
    );
  };

  const handleReorderPage = (fromIndex: number, toIndex: number) => {
    if (
      fromIndex < 0 ||
      toIndex < 0 ||
      fromIndex >= project.pages.length ||
      toIndex >= project.pages.length
    ) {
      return;
    }
    const next = [...project.pages];
    const [moved] = next.splice(fromIndex, 1);
    next.splice(toIndex, 0, moved);
    commitPagesChange(next);
  };

  // Clear Page
  const handleConfirmClearPage = () => {
    updateActivePage((p) => ({
      ...p,
      objects: createDefaultVennCircles(p.subjectA, p.subjectB),
      summary: { ...p.summary, text: '' },
    }));
    setSelectedIds([]);
    setConfirmClearOpen(false);
    showToast('Page reset to clean Venn circles');
  };

  // Fullscreen toggle
  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
        setIsFullscreen(true);
      } else {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch {
      setIsFullscreen((v) => !v);
    }
  };

  useEffect(() => {
    const onFsChange = () =>
      setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  // PNG & PDF Export
  const handleExportPng = async (pageIdx = activePageIndex) => {
    const el = exportPageRefs.current[pageIdx];
    if (!el) return;
    try {
      setExportingAction('png');
      const pg = project.pages[pageIdx] || activePage;
      await exportElementToPng(el, `${project.title}-${pg.name}`);
      showToast('PNG downloaded!');
    } catch (err) {
      showToast(
        err instanceof Error
          ? `PNG export failed: ${err.message}`
          : 'Could not export PNG. Please check external image permissions.'
      );
    } finally {
      setExportingAction(null);
    }
  };

  const handleExportPdf = async () => {
    const els = project.pages
      .map((_, idx) => exportPageRefs.current[idx])
      .filter((el): el is HTMLDivElement => el !== null);
    if (els.length === 0) return;
    try {
      setExportingAction('pdf');
      await exportElementsToMultiPagePdf(els, project.title);
      showToast('Multi-page PDF downloaded!');
    } catch (err) {
      showToast(
        err instanceof Error
          ? `PDF export failed: ${err.message}`
          : 'Could not export PDF.'
      );
    } finally {
      setExportingAction(null);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleSaveClick = () => {
    onManualSave();
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 1800);
  };

  const accentBarClass =
    project.workspaceAccent === 'berry'
      ? 'bg-[#8F1D24]'
      : project.workspaceAccent === 'slate'
      ? 'bg-[#1F2E3D]'
      : project.workspaceAccent === 'forest'
      ? 'bg-[#1E5631]'
      : 'bg-[#164232]';

  const noop = () => {};

  return (
    <div className="h-screen flex flex-col bg-[#EDEAE1] text-[#17261E] overflow-hidden">
      {/* Top Studio Bar */}
      <header
        className={`h-14 shrink-0 ${accentBarClass} text-white px-2.5 sm:px-4 flex items-center justify-between gap-2 shadow-sm z-30 no-print`}
      >
        {/* Left: Home + Project Title + Theme Accent */}
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={onBackHome}
            title="Back to Home"
            className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center shrink-0 cursor-pointer transition-colors"
          >
            <Home className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => setMobilePagesOpen(true)}
            title="Pages"
            className="lg:hidden h-9 px-2.5 rounded-xl bg-white/10 hover:bg-white/20 flex items-center gap-1.5 text-xs font-semibold shrink-0 cursor-pointer"
          >
            <Layers className="w-4 h-4" />
            <span>{project.pages.length}</span>
          </button>

          <input
            type="text"
            value={project.title}
            onChange={(e) =>
              onChangeProject({ ...project, title: e.target.value })
            }
            aria-label="Project title"
            className="font-display font-bold text-sm sm:text-base bg-transparent border-b border-transparent hover:border-white/30 focus:border-[#C9942D] focus:outline-none px-1 py-0.5 min-w-[110px] max-w-[180px] sm:max-w-[260px] truncate"
          />

          <select
            aria-label="Workspace theme"
            value={project.workspaceAccent}
            onChange={(e) =>
              onChangeProject({
                ...project,
                workspaceAccent: e.target.value as VennProject['workspaceAccent'],
              })
            }
            className="hidden xl:block text-[11px] bg-white/12 text-white rounded-lg px-2 py-1 border border-white/15 focus:outline-none cursor-pointer"
          >
            <option value="christmas" className="text-[#17261E]">
              Theme: Christmas
            </option>
            <option value="forest" className="text-[#17261E]">
              Theme: Evergreen
            </option>
            <option value="berry" className="text-[#17261E]">
              Theme: Warm Crimson
            </option>
            <option value="slate" className="text-[#17261E]">
              Theme: Classic Slate
            </option>
          </select>
        </div>

        {/* Center: Undo / Redo / Word Bank shortcut */}
        <div className="hidden md:flex items-center gap-1">
          <button
            type="button"
            disabled={past.length === 0}
            onClick={handleUndo}
            title="Undo (Ctrl+Z)"
            className="w-8 h-8 rounded-lg hover:bg-white/15 disabled:opacity-35 flex items-center justify-center cursor-pointer"
          >
            <Undo2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            disabled={future.length === 0}
            onClick={handleRedo}
            title="Redo (Ctrl+Y)"
            className="w-8 h-8 rounded-lg hover:bg-white/15 disabled:opacity-35 flex items-center justify-center cursor-pointer"
          >
            <Redo2 className="w-4 h-4" />
          </button>

          <div className="w-px h-5 bg-white/20 mx-1" />

          <button
            type="button"
            onClick={() => setActiveTab('wordbank')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'wordbank'
                ? 'bg-[#C9942D] text-[#17261E]'
                : 'bg-white/12 hover:bg-white/20 text-white'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Word Bank</span>
          </button>
        </div>

        {/* Right: Save, Preview, PNG, PDF, QR */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleSaveClick}
            title={
              lastSavedAt
                ? `Auto-saved at ${new Date(lastSavedAt).toLocaleTimeString()}`
                : 'Save to browser'
            }
            className="px-2.5 sm:px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            {justSaved ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#F6D365]" />
                <span className="hidden sm:inline">Saved</span>
              </>
            ) : (
              <>
                <Save className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Save</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setPreviewOpen(true)}
            title="Preview & Print"
            className="px-2.5 py-1.5 rounded-xl bg-white/12 hover:bg-white/20 text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Eye className="w-3.5 h-3.5" />
            <span className="hidden xl:inline">Preview</span>
          </button>

          <button
            type="button"
            disabled={exportingAction !== null}
            onClick={() => handleExportPng(activePageIndex)}
            title="Download Current Page as PNG"
            className="hidden sm:flex px-2.5 py-1.5 rounded-xl bg-white/12 hover:bg-white/20 text-xs font-semibold items-center gap-1 cursor-pointer whitespace-nowrap disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{exportingAction === 'png' ? '...' : 'PNG'}</span>
          </button>

          <button
            type="button"
            disabled={exportingAction !== null}
            onClick={handleExportPdf}
            title="Download All Pages as PDF"
            className="px-2.5 sm:px-3 py-1.5 rounded-xl bg-[#B92B27] hover:bg-[#a12420] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap disabled:opacity-50 shadow-xs"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>{exportingAction === 'pdf' ? '...' : 'PDF'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenQrModal}
            title="Classroom QR Code"
            className="w-9 h-9 rounded-xl bg-white/12 hover:bg-white/20 flex items-center justify-center cursor-pointer"
          >
            <QrCode className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Secondary Quick Action Bar (Copy, Paste, Select All, Clear, Zoom, Fullscreen) */}
      <div className="h-10 shrink-0 bg-white border-b border-[#164232]/12 px-3 flex items-center justify-between gap-2 text-xs no-print overflow-x-auto no-scrollbar">
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={handleUndo}
            disabled={past.length === 0}
            className="md:hidden px-2 py-1 rounded-lg border border-[#164232]/15 text-[#164232] disabled:opacity-35"
          >
            <Undo2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleRedo}
            disabled={future.length === 0}
            className="md:hidden px-2 py-1 rounded-lg border border-[#164232]/15 text-[#164232] disabled:opacity-35"
          >
            <Redo2 className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={handleCopy}
            disabled={selectedIds.length === 0}
            className="px-2.5 py-1 rounded-lg hover:bg-[#F3EFE4] text-[#164232] disabled:opacity-35 flex items-center gap-1 font-medium cursor-pointer whitespace-nowrap"
          >
            <Copy className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Copy</span>
          </button>
          <button
            type="button"
            onClick={handlePaste}
            disabled={clipboardRef.current.length === 0}
            className="px-2.5 py-1 rounded-lg hover:bg-[#F3EFE4] text-[#164232] disabled:opacity-35 flex items-center gap-1 font-medium cursor-pointer whitespace-nowrap"
          >
            <ClipboardPaste className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Paste</span>
          </button>
          <button
            type="button"
            onClick={handleSelectAll}
            className="px-2.5 py-1 rounded-lg hover:bg-[#F3EFE4] text-[#164232] font-medium cursor-pointer whitespace-nowrap"
          >
            Select All
          </button>
          {selectedIds.length > 0 && (
            <button
              type="button"
              onClick={handleDeleteSelected}
              className="px-2.5 py-1 rounded-lg bg-[#FDF2F2] text-[#B92B27] hover:bg-[#fbe3e3] font-semibold flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete ({selectedIds.length})</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setConfirmClearOpen(true)}
            className="px-2.5 py-1 rounded-lg hover:bg-[#FDF2F2] text-[#B92B27] font-medium flex items-center gap-1 cursor-pointer whitespace-nowrap"
          >
            <Eraser className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Clear Page</span>
          </button>
        </div>

        {/* Zoom & Fullscreen */}
        <div className="flex items-center gap-1.5 shrink-0">
          {lastSavedAt && !saveError && (
            <span className="hidden xl:inline text-[11px] text-[#5C6F63] mr-2">
              Auto-saved {new Date(lastSavedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          )}
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.24, Number((z - 0.1).toFixed(2))))}
            title="Zoom Out"
            className="p-1.5 rounded-lg hover:bg-[#F3EFE4] text-[#164232] cursor-pointer"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <span className="text-[11px] font-mono font-semibold text-[#164232] w-11 text-center tabular-nums">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(1.6, Number((z + 0.1).toFixed(2))))}
            title="Zoom In"
            className="p-1.5 rounded-lg hover:bg-[#F3EFE4] text-[#164232] cursor-pointer"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={fitToScreen}
            className="px-2 py-1 rounded-lg border border-[#164232]/15 text-[11px] font-semibold text-[#164232] hover:bg-[#F3EFE4] cursor-pointer"
          >
            Fit
          </button>
          <button
            type="button"
            onClick={toggleFullscreen}
            title="Toggle Fullscreen"
            className="p-1.5 rounded-lg hover:bg-[#F3EFE4] text-[#164232] cursor-pointer"
          >
            {isFullscreen ? (
              <Minimize2 className="w-3.5 h-3.5" />
            ) : (
              <Maximize2 className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
      </div>

      {/* Save Error Banner if Quota Exceeded */}
      {saveError && (
        <div className="bg-[#FDF2F2] border-b border-[#B92B27]/25 px-4 py-1.5 text-xs text-[#B92B27] font-medium text-center no-print">
          {saveError}
        </div>
      )}

      {/* Main Three-Column Workspace */}
      <div className="flex-1 flex overflow-hidden relative pb-[60px] lg:pb-0">
        {/* Left: Multiple-Page Panel */}
        <PageSidebar
          pages={project.pages}
          activePageId={activePage.id}
          mobileOpen={mobilePagesOpen}
          onCloseMobile={() => setMobilePagesOpen(false)}
          onSelectPage={(id) => {
            setActivePageId(id);
            setSelectedIds([]);
            setEditingId(null);
          }}
          onAddPage={handleAddPage}
          onDuplicatePage={handleDuplicatePage}
          onDeletePage={handleDeletePage}
          onRenamePage={handleRenamePage}
          onReorderPage={handleReorderPage}
        />

        {/* Center: Interactive Venn Canvas Viewport */}
        <main
          ref={viewportRef}
          className="flex-1 overflow-auto studio-scroll p-3 sm:p-6 flex items-start justify-center bg-[#E7E4DA] no-print"
        >
          <div
            style={{
              width: `${CANVAS_WIDTH * zoom}px`,
              height: `${CANVAS_HEIGHT * zoom}px`,
            }}
            className="relative shrink-0 my-auto"
          >
            <CanvasStage
              page={activePage}
              zoom={zoom}
              selectedIds={selectedIds}
              editingId={editingId}
              stageRef={stageRef}
              onSelectIds={(ids) => {
                setSelectedIds(ids);
                if (ids.length > 0 && window.innerWidth >= 1024 && activeTab !== 'wordbank') {
                  setActiveTab('properties');
                }
              }}
              onStartEdit={setEditingId}
              onUpdateObject={handleUpdateObject}
              onCommitObjectsSnapshot={handleCommitObjectsSnapshot}
              onUpdatePageMeta={(patch) =>
                updateActivePage((p) => ({ ...p, ...patch }), false)
              }
              onUpdateSummary={(patch: Partial<SummarySection>) =>
                updateActivePage(
                  (p) => ({ ...p, summary: { ...p.summary, ...patch } }),
                  false
                )
              }
              onDropWordPhrase={(phrase, x, y) =>
                handleInsertPhraseToCanvas(phrase, 'similarity', x, y)
              }
              onDropSticker={(stk, x, y) => handleAddSticker(stk, x, y)}
            />
          </div>
        </main>

        {/* Right: Editing Toolbar & Word Bank */}
        <RightToolbar
          activeTab={activeTab}
          onChangeTab={setActiveTab}
          page={activePage}
          selectedObjects={selectedObjects}
          customVocab={customVocab}
          mobileSheetOpen={mobileSheetOpen}
          onSetMobileSheetOpen={setMobileSheetOpen}
          onUpdateObject={(id, patch) => handleUpdateObject(id, patch, true)}
          onAddText={handleAddText}
          onAddSticker={(stk) => handleAddSticker(stk)}
          onAddShape={handleAddShape}
          onAddArrow={handleAddArrow}
          onAddImage={handleAddImage}
          onAddVennCircle={() => {
            const id = makeId('circle');
            const extra: CanvasObject = {
              id,
              type: 'venn-circle',
              role: 'extra',
              label: 'Subject C',
              x: 385,
              y: 235,
              width: 420,
              height: 420,
              rotation: 0,
              zIndex: 3,
              locked: false,
              opacity: 1,
              fillColor: '#C9942D',
              fillOpacity: 0.12,
              strokeColor: '#C9942D',
              strokeWidth: 4,
              strokeStyle: 'solid',
              labelColor: '#8A6112',
            };
            updateActivePage((p) => ({
              ...p,
              objects: [...p.objects, extra],
            }));
            setSelectedIds([id]);
          }}
          onResetVennCircles={() => {
            updateActivePage((p) => ({
              ...p,
              objects: [
                ...p.objects.filter((o) => o.type !== 'venn-circle'),
                ...createDefaultVennCircles(p.subjectA, p.subjectB),
              ],
            }));
            showToast('Default 2-circle Venn restored');
          }}
          onToggleOverlapLabel={() =>
            updateActivePage((p) => ({
              ...p,
              showOverlapLabel: !p.showOverlapLabel,
            }))
          }
          onUpdateOverlapLabel={(overlapLabel) =>
            updateActivePage((p) => ({ ...p, overlapLabel }), false)
          }
          onUpdateBackground={(patch: Partial<PageBackground>) =>
            updateActivePage((p) => ({
              ...p,
              background: { ...p.background, ...patch },
            }))
          }
          onUpdateSummary={(patch) =>
            updateActivePage((p) => ({
              ...p,
              summary: { ...p.summary, ...patch },
            }))
          }
          onBringForward={handleBringForward}
          onSendBackward={handleSendBackward}
          onDuplicateSelected={handleDuplicateSelected}
          onDeleteSelected={handleDeleteSelected}
          onToggleLockSelected={handleToggleLockSelected}
          onAddCustomVocab={onAddCustomVocab}
          onDeleteCustomVocab={onDeleteCustomVocab}
          onInsertPhraseToCanvas={(phrase, cat) =>
            handleInsertPhraseToCanvas(phrase, cat)
          }
          onInsertPhraseToSummary={handleInsertPhraseToSummary}
        />
      </div>

      {/* Clear Page Confirmation Modal */}
      {confirmClearOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 no-print"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-sm rounded-2xl bg-white border border-[#164232]/20 p-5 shadow-xl space-y-4">
            <h3 className="font-display text-lg font-bold text-[#164232]">
              Clear this page?
            </h3>
            <p className="text-xs text-[#4A5E52] leading-relaxed">
              This will remove all notes, stickers, shapes, and summary text on “
              {activePage.name}” and reset the two default Venn circles.
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmClearOpen(false)}
                className="px-4 py-2 rounded-xl border border-[#164232]/20 text-xs font-semibold text-[#164232] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmClearPage}
                className="px-4 py-2 rounded-xl bg-[#B92B27] text-white text-xs font-semibold hover:bg-[#9f2320] cursor-pointer"
              >
                Clear Page
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Preview & Export Modal */}
      <PreviewExportModal
        isOpen={previewOpen}
        project={project}
        initialPageIndex={activePageIndex}
        exportingAction={exportingAction}
        onClose={() => setPreviewOpen(false)}
        onExportPng={handleExportPng}
        onExportPdf={handleExportPdf}
        onPrint={handlePrint}
      />

      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed bottom-20 lg:bottom-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-xl bg-[#164232] text-white text-xs font-semibold shadow-lg no-print">
          {toastMsg}
        </div>
      )}

      {/* Offscreen Unscaled Export Stages (Used for clean 2x PNG & Multi-Page PDF) */}
      <div
        aria-hidden="true"
        className="fixed -left-[99999px] top-0 pointer-events-none opacity-100 no-print"
      >
        {project.pages.map((pg, idx) => (
          <div
            key={`export-${pg.id}`}
            ref={(el) => {
              exportPageRefs.current[idx] = el;
            }}
            style={{
              width: `${CANVAS_WIDTH}px`,
              height: `${CANVAS_HEIGHT}px`,
            }}
          >
            <CanvasStage
              page={pg}
              zoom={1}
              selectedIds={[]}
              editingId={null}
              isExporting
              onSelectIds={noop}
              onStartEdit={noop}
              onUpdateObject={noop}
              onCommitObjectsSnapshot={noop}
              onUpdatePageMeta={noop}
              onUpdateSummary={noop}
            />
          </div>
        ))}
      </div>

      {/* Print-Friendly Multi-Page View */}
      <div className="hidden print-only-pages">
        {project.pages.map((pg, idx) => (
          <div
            key={`print-${pg.id}`}
            className={idx < project.pages.length - 1 ? 'print-page-break' : ''}
            style={{
              width: `${CANVAS_WIDTH * 0.8}px`,
              height: `${CANVAS_HEIGHT * 0.8}px`,
              margin: '0 auto',
            }}
          >
            <CanvasStage
              page={pg}
              zoom={0.8}
              selectedIds={[]}
              editingId={null}
              isExporting
              onSelectIds={noop}
              onStartEdit={noop}
              onUpdateObject={noop}
              onCommitObjectsSnapshot={noop}
              onUpdatePageMeta={noop}
              onUpdateSummary={noop}
            />
          </div>
        ))}
      </div>
    </div>
  );
};
