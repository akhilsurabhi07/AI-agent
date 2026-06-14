import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Portfolio, PortfolioSection, PortfolioTheme } from '@/types/portfolio';

interface EditorState {
  portfolio: Portfolio | null;
  selectedSectionId: string | null;
  previewMode: 'edit' | 'preview' | 'gif-preview';
  
  setPortfolio: (portfolio: Portfolio) => void;
  setSelectedSection: (id: string | null) => void;
  setPreviewMode: (mode: 'edit' | 'preview' | 'gif-preview') => void;
  updateSection: (sectionId: string, updates: Partial<PortfolioSection>) => void;
  reorderSections: (sections: PortfolioSection[]) => void;
  updateTheme: (theme: Partial<PortfolioTheme>) => void;
  updateTemplate: (template: string) => void;
}

export const useEditorStore = create<EditorState>()(
  persist(
    (set) => ({
      portfolio: null,
      selectedSectionId: null,
      previewMode: 'edit',

      setPortfolio: (portfolio) => set({ portfolio }),
      setSelectedSection: (selectedSectionId) => set({ selectedSectionId }),
      setPreviewMode: (previewMode) => set({ previewMode }),
      
      updateSection: (sectionId, updates) =>
        set((state) => {
          if (!state.portfolio) return {};
          const updatedSections = state.portfolio.sections.map((sec) =>
            sec.id === sectionId ? { ...sec, ...updates } : sec
          );
          return {
            portfolio: {
              ...state.portfolio,
              sections: updatedSections,
              updatedAt: new Date(),
            },
          };
        }),

      reorderSections: (sections) =>
        set((state) => {
          if (!state.portfolio) return {};
          // Ensure order values are corrected after reordering
          const ordered = sections.map((sec, idx) => ({ ...sec, order: idx }));
          return {
            portfolio: {
              ...state.portfolio,
              sections: ordered,
              updatedAt: new Date(),
            },
          };
        }),

      updateTheme: (themeUpdates) =>
        set((state) => {
          if (!state.portfolio) return {};
          return {
            portfolio: {
              ...state.portfolio,
              theme: { ...state.portfolio.theme, ...themeUpdates },
              updatedAt: new Date(),
            },
          };
        }),

      updateTemplate: (template) =>
        set((state) => {
          if (!state.portfolio) return {};
          return {
            portfolio: {
              ...state.portfolio,
              template,
              updatedAt: new Date(),
            },
          };
        }),
    }),
    {
      name: 'portfolio-editor-storage',
      partialize: (state) => ({
        portfolio: state.portfolio,
        previewMode: state.previewMode,
      }),
    }
  )
);
