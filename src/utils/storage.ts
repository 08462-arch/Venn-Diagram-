import { VennProject, VocabItem } from '../types/vennify';

const ACTIVE_PROJECT_KEY = 'vennify_active_project_v1';
const SAVED_TIMESTAMP_KEY = 'vennify_last_saved_v1';
const CUSTOM_VOCAB_KEY = 'vennify_custom_vocab_v1';
const PUBLIC_URL_KEY = 'vennify_public_url_v1';

export interface SaveResult {
  ok: boolean;
  savedAt?: string;
  error?: string;
}

export function saveProjectToLocal(project: VennProject): SaveResult {
  try {
    const now = new Date().toISOString();
    const payload: VennProject = { ...project, updatedAt: now };
    localStorage.setItem(ACTIVE_PROJECT_KEY, JSON.stringify(payload));
    localStorage.setItem(SAVED_TIMESTAMP_KEY, now);
    return { ok: true, savedAt: now };
  } catch (err) {
    const message =
      err instanceof Error && err.name === 'QuotaExceededError'
        ? 'Browser storage is full. Try removing large uploaded images or exporting your work as PDF/PNG.'
        : 'Could not save to browser storage.';
    return { ok: false, error: message };
  }
}

export function loadProjectFromLocal(): { project: VennProject | null; savedAt: string | null } {
  try {
    const raw = localStorage.getItem(ACTIVE_PROJECT_KEY);
    const savedAt = localStorage.getItem(SAVED_TIMESTAMP_KEY);
    if (!raw) return { project: null, savedAt: null };
    const parsed = JSON.parse(raw) as VennProject;
    if (!parsed || !Array.isArray(parsed.pages) || parsed.pages.length === 0) {
      return { project: null, savedAt: null };
    }
    return { project: parsed, savedAt };
  } catch {
    return { project: null, savedAt: null };
  }
}

export function loadCustomVocab(): VocabItem[] {
  try {
    const raw = localStorage.getItem(CUSTOM_VOCAB_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as VocabItem[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCustomVocab(items: VocabItem[]): void {
  try {
    localStorage.setItem(CUSTOM_VOCAB_KEY, JSON.stringify(items));
  } catch {
    // ignore quota issues for small vocab list
  }
}

export function loadSavedPublicUrl(): string {
  try {
    return localStorage.getItem(PUBLIC_URL_KEY) || '';
  } catch {
    return '';
  }
}

export function savePublicUrl(url: string): void {
  try {
    localStorage.setItem(PUBLIC_URL_KEY, url);
  } catch {
    // ignore
  }
}
