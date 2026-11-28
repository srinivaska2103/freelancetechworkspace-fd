'use client';

import { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { Search, ArrowRight, Loader2, Users, FolderKanban, FileText, UserCheck } from 'lucide-react';
import axios from '@/lib/axios';
import { extractCompanySlugFromPath } from '@/utils/companyHelper';

export function GlobalSearchModal({ isOpen, onClose }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState({ clients: [], projects: [], invoices: [], employees: [] });
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const companySlug = extractCompanySlugFromPath(pathname) || 'vexatech';

  useEffect(() => {
    if (!isOpen) {
      setQuery('');
      return;
    }

    let cancel = false;
    const fetchResults = async () => {
      try {
        setLoading(true);
        const res = await axios.get('/search', { params: { q: query } });
        if (!cancel && res.data?.success) {
          setResults(res.data.data || { clients: [], projects: [], invoices: [], employees: [] });
        }
      } catch (e) {
        // fail gracefully
      } finally {
        if (!cancel) setLoading(false);
      }
    };

    const timer = setTimeout(fetchResults, query ? 250 : 0);
    return () => {
      cancel = true;
      clearTimeout(timer);
    };
  }, [isOpen, query]);

  if (!isOpen) return null;

  const navigateTo = (targetHref) => {
    onClose();
    const finalHref = targetHref.startsWith(`/${companySlug}`) ? targetHref : `/${companySlug}${targetHref}`;
    router.push(finalHref);
  };

  const categories = [
    { title: 'Clients', icon: Users, items: results.clients },
    { title: 'Projects', icon: FolderKanban, items: results.projects },
    { title: 'Invoices', icon: FileText, items: results.invoices },
    { title: 'Employees', icon: UserCheck, items: results.employees }
  ].filter(cat => cat.items && cat.items.length > 0);

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 p-4 bg-slate-900/50 backdrop-blur-xs">
      <div className="w-full max-w-xl bg-white dark:bg-[#14132B] border border-slate-200 dark:border-[#262447] rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Search Input Bar */}
        <div className="flex items-center px-4 py-3.5 border-b border-slate-100 dark:border-[#262447]">
          {loading ? (
            <Loader2 className="w-5 h-5 text-[#6A00F4] mr-3 shrink-0 animate-spin" />
          ) : (
            <Search className="w-5 h-5 text-slate-400 mr-3 shrink-0" />
          )}
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search clients, projects, invoices, or employees..."
            className="w-full text-sm bg-transparent text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none"
          />
          <kbd className="hidden sm:inline-block px-2 py-0.5 text-[10px] font-mono text-slate-400 bg-slate-100 dark:bg-[#1E1B4B] rounded border border-slate-200 dark:border-[#2E285F]">
            ESC
          </kbd>
        </div>

        {/* Search Results Preview */}
        <div className="max-h-96 overflow-y-auto p-4 space-y-4">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-2 flex items-center justify-between">
            <span>Live Database Records</span>
            {loading && <span className="text-[10px] text-[#6A00F4]">Fetching...</span>}
          </div>

          {categories.length === 0 && !loading && (
            <div className="p-8 text-center text-xs text-slate-400">
              No matching records found in the database.
            </div>
          )}

          <div className="space-y-3">
            {categories.map((cat, idx) => (
              <div key={idx} className="space-y-1">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 px-2 flex items-center gap-1.5">
                  <cat.icon className="w-3.5 h-3.5 text-[#6A00F4]" />
                  {cat.title}
                </span>
                <div className="space-y-0.5">
                  {cat.items.map((item, itemIdx) => (
                    <button
                      key={itemIdx}
                      onClick={() => navigateTo(item.href)}
                      className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs text-slate-700 dark:text-slate-200 hover:bg-[#F2EAFE] dark:hover:bg-[#21163B] hover:text-[#6A00F4] transition text-left group"
                    >
                      <span className="font-medium truncate">{item.title}</span>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#6A00F4] transition shrink-0 ml-2" />
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer Hint */}
        <div className="px-4 py-2.5 bg-slate-50 dark:bg-[#101025] border-t border-slate-100 dark:border-[#262447] flex items-center justify-between text-[11px] text-slate-400">
          <span>Connected to PostgreSQL live database</span>
          <button onClick={onClose} className="hover:text-slate-600 dark:hover:text-slate-200">
            Close [Esc]
          </button>
        </div>
      </div>
    </div>
  );
}
