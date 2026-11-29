import { create } from 'zustand';
import api from '@/services/api';

export const useCompanyStore = create((set, get) => ({
  company: null,
  isLoading: false,
  error: null,

  fetchCompany: async (slug) => {
    try {
      set({ isLoading: true, error: null });
      // If user authenticated, fetch full profile, else fetch public by slug
      let res;
      try {
        res = await api.get('/company/profile');
      } catch (err) {
        if (slug) {
          res = await api.get(`/company/public/${slug}`);
        }
      }
      if (res?.data?.success && res?.data?.data) {
        const comp = res.data.data;
        set({ company: comp, isLoading: false });
        get().updateBrowserFavicon(comp.logoUrl, comp.companyName);
        return comp;
      }
    } catch (err) {
      set({ isLoading: false, error: err.message });
    }
  },

  setCompany: (comp) => {
    set({ company: comp });
    get().updateBrowserFavicon(comp?.logoUrl, comp?.companyName);
  },

  updateBrowserFavicon: (logoUrl, companyName) => {
    if (typeof window === 'undefined') return;
    try {
      if (companyName) {
        document.title = `${companyName} — Business Management System`;
      }

      if (logoUrl) {
        const apiBase = process.env.NEXT_PUBLIC_API_URL?.replace('/api/v1', '') || 'http://localhost:5000';
        const fullUrl = logoUrl.startsWith('http') ? logoUrl : `${apiBase}${logoUrl}`;

        // Update all icon link tags or create them
        const rels = ['icon', 'shortcut icon', 'apple-touch-icon'];
        rels.forEach((rel) => {
          let link = document.querySelector(`link[rel="${rel}"]`);
          if (!link) {
            link = document.createElement('link');
            link.rel = rel;
            document.head.appendChild(link);
          }
          link.href = `${fullUrl}?v=${Date.now()}`;
        });
      }
    } catch (e) {
      console.warn('Could not update browser tab branding:', e);
    }
  }
}));

export default useCompanyStore;
