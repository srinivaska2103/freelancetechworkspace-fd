import { create } from 'zustand';

export const useUIStore = create((set) => ({
  sidebarCollapsed: false,
  mobileSidebarOpen: false,
  theme: 'light', // Pure light theme across entire application

  toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
  setSidebarCollapsed: (val) => set({ sidebarCollapsed: val }),
  setMobileSidebarOpen: (val) => set({ mobileSidebarOpen: val }),
  setNotificationOpen: (val) => set({ notificationOpen: val }),
  setProfileMenuOpen: (val) => set({ profileMenuOpen: val }),
  setSearchModalOpen: (val) => set({ searchModalOpen: val }),

  setTheme: () => {
    // Permanent light theme
    if (typeof window !== 'undefined') {
      localStorage.setItem('vexa_theme', 'light');
      applyThemeToDocument('light');
    }
    set({ theme: 'light' });
  },

  initTheme: () => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('vexa_theme', 'light');
      applyThemeToDocument('light');
      set({ theme: 'light' });
    }
  }
}));

function applyThemeToDocument() {
  const root = document.documentElement;
  root.classList.remove('dark');
}

