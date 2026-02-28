import { create } from 'zustand';
import type { Link } from '@/types/link';

interface EditorState {
  links: Link[];
  isDirty: boolean;
  setLinks: (links: Link[]) => void;
  setDirty: (dirty: boolean) => void;
  addLink: (link: Link) => void;
  updateLink: (id: string, updates: Partial<Link>) => void;
  removeLink: (id: string) => void;
  reorderLinks: (startIndex: number, endIndex: number) => void;
  toggleLink: (id: string) => void;
}

export const useEditorStore = create<EditorState>((set) => ({
  links: [],
  isDirty: false,

  setLinks: (links) => set({ links }),

  setDirty: (isDirty) => set({ isDirty }),

  addLink: (link) =>
    set((state) => ({
      links: [...state.links, link],
      isDirty: true,
    })),

  updateLink: (id, updates) =>
    set((state) => ({
      links: state.links.map((link) =>
        link.id === id ? { ...link, ...updates } : link
      ),
      isDirty: true,
    })),

  removeLink: (id) =>
    set((state) => ({
      links: state.links.filter((link) => link.id !== id),
      isDirty: true,
    })),

  reorderLinks: (startIndex, endIndex) =>
    set((state) => {
      const updated = [...state.links];
      const [removed] = updated.splice(startIndex, 1);
      if (removed) {
        updated.splice(endIndex, 0, removed);
      }
      // Update positions to match new order
      const reindexed = updated.map((link, index) => ({
        ...link,
        position: index,
      }));
      return { links: reindexed, isDirty: true };
    }),

  toggleLink: (id) =>
    set((state) => ({
      links: state.links.map((link) =>
        link.id === id ? { ...link, is_active: !link.is_active } : link
      ),
      isDirty: true,
    })),
}));
