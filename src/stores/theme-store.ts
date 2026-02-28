import { create } from 'zustand';
import type { Theme, ThemeConfig } from '@/types/theme';

interface ThemeState {
  /** List of all available themes */
  themes: Theme[];
  /** Currently applied (saved to DB) theme ID */
  activeThemeId: string | null;
  /** Currently selected theme ID in the picker (may differ from active during preview) */
  selectedThemeId: string | null;
  /** Theme config being previewed (live in phone mockup) */
  previewConfig: ThemeConfig | null;
  /** Whether unsaved changes exist */
  isDirty: boolean;

  /** Set the list of available themes */
  setThemes: (themes: Theme[]) => void;
  /** Set the active (saved) theme ID */
  setActiveTheme: (id: string) => void;
  /** Set the selected theme in the picker and update preview */
  setSelectedTheme: (id: string) => void;
  /** Directly set the preview config */
  setPreviewConfig: (config: ThemeConfig) => void;
  /** Mark as dirty/clean */
  setDirty: (dirty: boolean) => void;
  /** Reset preview back to the active theme config */
  resetPreview: () => void;
}

export const useThemeStore = create<ThemeState>((set, get) => ({
  themes: [],
  activeThemeId: null,
  selectedThemeId: null,
  previewConfig: null,
  isDirty: false,

  setThemes: (themes) => set({ themes }),

  setActiveTheme: (id) => {
    const { themes } = get();
    const theme = themes.find((t) => t.id === id || t.slug === id);
    set({
      activeThemeId: id,
      selectedThemeId: id,
      previewConfig: theme?.config ?? null,
      isDirty: false,
    });
  },

  setSelectedTheme: (id) => {
    const { themes, activeThemeId } = get();
    const theme = themes.find((t) => t.id === id || t.slug === id);
    set({
      selectedThemeId: id,
      previewConfig: theme?.config ?? null,
      isDirty: id !== activeThemeId,
    });
  },

  setPreviewConfig: (config) =>
    set({
      previewConfig: config,
      isDirty: true,
    }),

  setDirty: (isDirty) => set({ isDirty }),

  resetPreview: () => {
    const { themes, activeThemeId } = get();
    const activeTheme = themes.find(
      (t) => t.id === activeThemeId || t.slug === activeThemeId
    );
    set({
      selectedThemeId: activeThemeId,
      previewConfig: activeTheme?.config ?? null,
      isDirty: false,
    });
  },
}));
