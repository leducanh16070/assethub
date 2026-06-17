import React, { useState, useEffect, useRef } from 'react';
import { Search, Loader2, X, ArrowUpRight, User, Landmark, Briefcase, FileSignature, FolderGit2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';

interface SearchResultItem {
  id: string;
  name: string;
  code: string;
  type: 'client' | 'asset' | 'staff' | 'project' | 'contract';
}

interface SearchResults {
  clients: SearchResultItem[];
  assets: SearchResultItem[];
  staff: SearchResultItem[];
  projects: SearchResultItem[];
  contracts: SearchResultItem[];
}

export const GlobalSearch: React.FC = () => {
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [results, setResults] = useState<SearchResults>({
    clients: [],
    assets: [],
    staff: [],
    projects: [],
    contracts: []
  });

  // Debounce query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query);
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  // Fetch results when debounced query changes
  useEffect(() => {
    if (debouncedQuery.trim().length < 2) {
      setResults({ clients: [], assets: [], staff: [], projects: [], contracts: [] });
      setLoading(false);
      return;
    }

    const fetchSearchResults = async () => {
      setLoading(true);
      try {
        const response = await api.get(`/search?q=${encodeURIComponent(debouncedQuery)}&limit=6`);
        setResults(response.data || { clients: [], assets: [], staff: [], projects: [], contracts: [] });
      } catch (err) {
        console.error('Error fetching global search results:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchSearchResults();
  }, [debouncedQuery]);

  // Global hotkeys listener: Ctrl+K / Cmd+K and Esc
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ctrl+K or Cmd+K to focus search input
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
        setShowResults(true);
      }

      // Escape to blur search and close dropdown
      if (e.key === 'Escape') {
        setShowResults(false);
        inputRef.current?.blur();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Handle outside click to close results
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setShowResults(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const handleResultClick = (item: SearchResultItem) => {
    setShowResults(false);
    setQuery('');

    // Route matching requested redirections
    switch (item.type) {
      case 'client':
        navigate(`/clients?clientId=${item.id}`);
        break;
      case 'asset':
        navigate(`/assets?assetId=${item.id}`);
        break;
      case 'staff':
        navigate(`/staff?staffId=${item.id}`);
        break;
      case 'project':
        navigate(`/project-assignments`);
        break;
      case 'contract':
        navigate(`/vault/contracts`);
        break;
      default:
        break;
    }
  };

  const hasAnyResults = 
    results.clients.length > 0 ||
    results.assets.length > 0 ||
    results.staff.length > 0 ||
    results.projects.length > 0 ||
    results.contracts.length > 0;

  const getCategoryIcon = (type: string) => {
    const cls = "w-3.5 h-3.5 text-slate-400 dark:text-slate-500 group-hover:text-[#0097A7] transition-all";
    switch (type) {
      case 'client': return <User className={cls} />;
      case 'asset': return <Landmark className={cls} />;
      case 'staff': return <Briefcase className={cls} />;
      case 'project': return <FolderGit2 className={cls} />;
      case 'contract': return <FileSignature className={cls} />;
      default: return <Search className={cls} />;
    }
  };

  const getCategoryLabel = (type: string) => {
    switch (type) {
      case 'client': return 'Khách hàng';
      case 'asset': return 'Tài sản';
      case 'staff': return 'Nhân sự';
      case 'project': return 'Dự án';
      case 'contract': return 'Hợp đồng';
      default: return 'Khác';
    }
  };

  return (
    <div className="relative w-full md:max-w-md lg:max-w-lg" ref={containerRef} id="global-search-container">
      {/* Search Input Bar */}
      <div className="relative group">
        <Search 
          size={16} 
          className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 group-focus-within:text-[#0097A7] transition-colors duration-250 z-10 pointer-events-none" 
        />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setShowResults(true);
          }}
          onFocus={() => setShowResults(true)}
          placeholder="Tìm kiếm khách hàng, tài sản, nhân sự, dự án..."
          className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-xl pl-11 pr-14 py-2.5 text-xs text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 outline-none focus:border-[#0097A7] dark:focus:border-[#0097A7] focus:ring-1 focus:ring-[#0097A7] dark:focus:ring-[#0097A7] shadow-sm dark:shadow-none transition-all duration-300"
        />

        {/* Clear input or Loader */}
        <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-1.5 z-10">
          {loading ? (
            <Loader2 size={14} className="animate-spin text-[#0097A7]" />
          ) : query ? (
            <button 
              onClick={() => {
                setQuery('');
                setResults({ clients: [], assets: [], staff: [], projects: [], contracts: [] });
              }}
              className="p-0.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md text-slate-400 hover:text-slate-600 transition-colors"
            >
              <X size={13} />
            </button>
          ) : (
            <span className="hidden sm:inline-flex items-center gap-0.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 rounded px-1.5 py-0.5 text-[8.5px] font-bold text-slate-450 uppercase font-mono tracking-widest select-none">
              <span className="text-[10px] font-sans">⌘</span>K
            </span>
          )}
        </div>
      </div>

      {/* Suggestion Dropdown panel */}
      {showResults && query.trim().length >= 2 && (
        <div className="absolute left-0 right-0 mt-2 w-full bg-white dark:bg-slate-905 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl z-30 overflow-hidden divide-y divide-slate-100 dark:divide-slate-800/60 transition-all">
          
          <div className="max-h-[380px] overflow-y-auto divide-y divide-slate-100 dark:divide-slate-850">
            {!hasAnyResults && !loading ? (
              <div className="text-center py-10 font-sans">
                <Search size={22} className="mx-auto text-slate-300 dark:text-slate-705 mb-2.5" />
                <p className="text-xs text-slate-500 dark:text-slate-400 font-bold">Không tìm thấy kết quả</p>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1">Thử dùng các từ khóa khác như "Vinh", "ASSET", "Canary"...</p>
              </div>
            ) : (
              (['clients', 'assets', 'staff', 'projects', 'contracts'] as const).map((categoryKey) => {
                const categoryList = results[categoryKey] || [];
                if (categoryList.length === 0) return null;

                return (
                  <div key={categoryKey} className="p-2 space-y-1 text-left">
                    {/* Category Header Label */}
                    <div className="px-2.5 py-1.5 flex items-center gap-1.5">
                      <span className="text-[9px] font-black text-[#0097A7] dark:text-teal-550 font-mono tracking-widest uppercase">
                        {getCategoryLabel(categoryKey === 'clients' ? 'client' : categoryKey === 'assets' ? 'asset' : categoryKey === 'staff' ? 'staff' : categoryKey === 'projects' ? 'project' : 'contract')}
                      </span>
                      <span className="h-0.5 w-0.5 rounded-full bg-slate-300 dark:bg-slate-700" />
                      <span className="text-[9px] font-mono font-bold text-slate-400 bg-slate-100 dark:bg-slate-850 px-1.5 py-0.5 rounded-full">
                        {categoryList.length} kết quả
                      </span>
                    </div>

                    {/* Result lines */}
                    <div className="space-y-0.5">
                      {categoryList.map((item) => (
                        <button
                          key={item.id}
                          onClick={() => handleResultClick(item)}
                          className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/55 transition-all text-left font-sans group cursor-pointer"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="p-1.5 bg-slate-100 dark:bg-slate-800/80 rounded-lg group-hover:bg-[#0097A7]/10 transition-all">
                              {getCategoryIcon(item.type)}
                            </div>
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-slate-800 dark:text-slate-205 truncate">
                                {item.name}
                              </p>
                              <p className="text-[9.5px] text-slate-400 dark:text-slate-500 font-mono tracking-wider truncate mt-0.5">
                                Mã: {item.code}
                              </p>
                            </div>
                          </div>
                          <ArrowUpRight size={13} className="text-slate-300 dark:text-slate-600 group-hover:text-[#0097A7] dark:group-hover:text-teal-400 transition-colors shrink-0 ml-2" />
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Guidelines Footer */}
          <div className="px-4 py-2 flex justify-between items-center bg-slate-50 dark:bg-slate-950/40 text-[9px] text-slate-400 font-mono">
            <span>Dùng <kbd className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-1 py-0.5 rounded">↑↓</kbd> để di chuyển</span>
            <span>Bấm <kbd className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-1 py-0.5 rounded">Esc</kbd> để đóng</span>
          </div>

        </div>
      )}
    </div>
  );
};
