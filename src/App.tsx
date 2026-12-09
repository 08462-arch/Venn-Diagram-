import { useEffect, useState } from 'react';
import { QrShareModal } from './components/QrShareModal';
import { WelcomeView } from './components/WelcomeView';
import { WorkspaceView } from './components/WorkspaceView';
import { createBlankPage, makeId, ProjectTemplate } from './data/templates';
import { VennProject, VocabItem } from './types/vennify';
import {
  loadCustomVocab,
  loadProjectFromLocal,
  saveCustomVocab,
  saveProjectToLocal,
} from './utils/storage';

export default function App() {
  const [savedSnapshot, setSavedSnapshot] = useState<{
    project: VennProject | null;
    savedAt: string | null;
  }>(() => loadProjectFromLocal());

  const [activeProject, setActiveProject] = useState<VennProject | null>(() => {
    try {
      if (
        localStorage.getItem('vennify_in_workspace_v1') === 'true' &&
        savedSnapshot.project
      ) {
        return savedSnapshot.project;
      }
    } catch {
      // ignore
    }
    return null;
  });

  useEffect(() => {
    try {
      localStorage.setItem(
        'vennify_in_workspace_v1',
        activeProject ? 'true' : 'false'
      );
    } catch {
      // ignore
    }
  }, [activeProject]);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(
    savedSnapshot.savedAt
  );
  const [saveError, setSaveError] = useState<string | null>(null);
  const [customVocab, setCustomVocab] = useState<VocabItem[]>(() =>
    loadCustomVocab()
  );
  const [qrOpen, setQrOpen] = useState(false);

  // Auto-save active project to localStorage cleanly
  useEffect(() => {
    if (!activeProject) return;
    const timer = setTimeout(() => {
      const res = saveProjectToLocal(activeProject);
      if (res.ok && res.savedAt) {
        setLastSavedAt(res.savedAt);
        setSaveError(null);
        setSavedSnapshot({ project: activeProject, savedAt: res.savedAt });
      } else if (!res.ok && res.error) {
        setSaveError(res.error);
      }
    }, 350);
    return () => clearTimeout(timer);
  }, [activeProject]);

  const handleManualSave = () => {
    if (!activeProject) return;
    const res = saveProjectToLocal(activeProject);
    if (res.ok && res.savedAt) {
      setLastSavedAt(res.savedAt);
      setSaveError(null);
      setSavedSnapshot({ project: activeProject, savedAt: res.savedAt });
    } else if (!res.ok && res.error) {
      setSaveError(res.error);
    }
  };

  const handleStartCustom = (
    subjectA: string,
    subjectB: string,
    groupName: string,
    studentNames: string
  ) => {
    const now = new Date().toISOString();
    const project: VennProject = {
      id: makeId('proj'),
      title: `${subjectA} vs. ${subjectB}`,
      workspaceAccent: 'christmas',
      createdAt: now,
      updatedAt: now,
      pages: [createBlankPage(1, subjectA, subjectB, groupName, studentNames)],
    };
    setActiveProject(project);
  };

  const handleSelectTemplate = (template: ProjectTemplate) => {
    const project = template.buildProject();
    setActiveProject(project);
  };

  const handleResumeSaved = () => {
    const loaded = loadProjectFromLocal();
    if (loaded.project) {
      setActiveProject(loaded.project);
      setLastSavedAt(loaded.savedAt);
    }
  };

  const handleAddCustomVocab = (item: VocabItem) => {
    const next = [item, ...customVocab];
    setCustomVocab(next);
    saveCustomVocab(next);
  };

  const handleDeleteCustomVocab = (id: string) => {
    const next = customVocab.filter((v) => v.id !== id);
    setCustomVocab(next);
    saveCustomVocab(next);
  };

  return (
    <>
      {activeProject ? (
        <WorkspaceView
          project={activeProject}
          lastSavedAt={lastSavedAt}
          saveError={saveError}
          customVocab={customVocab}
          onChangeProject={setActiveProject}
          onManualSave={handleManualSave}
          onBackHome={() => {
            handleManualSave();
            setActiveProject(null);
          }}
          onOpenQrModal={() => setQrOpen(true)}
          onAddCustomVocab={handleAddCustomVocab}
          onDeleteCustomVocab={handleDeleteCustomVocab}
        />
      ) : (
        <WelcomeView
          savedProject={savedSnapshot.project}
          savedAt={savedSnapshot.savedAt}
          onResumeSaved={handleResumeSaved}
          onStartCustom={handleStartCustom}
          onSelectTemplate={handleSelectTemplate}
          onOpenQrModal={() => setQrOpen(true)}
        />
      )}

      <QrShareModal isOpen={qrOpen} onClose={() => setQrOpen(false)} />
    </>
  );
}
