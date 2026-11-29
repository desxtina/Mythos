import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { Search, Globe, ChevronRight } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../auth/AuthContext';

export default function SearchBar() {
  const { mythSlug, articleSlug, "*": catPath } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  
  // State
  const [query, setQuery] = useState("");
  const [isGlobal, setIsGlobal] = useState(false); // Default: Local
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  
  const wrapperRef = useRef(null);

  // Debounce logic
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (query.length >= 2) {
        performSearch();
      } else {
        setResults([]);
      }
    }, 400); // 400ms delay

    return () => clearTimeout(delayDebounceFn);
  }, [query, isGlobal, mythSlug, articleSlug, catPath]);

  // Click outside to close
  useEffect(() => {
    function handleClickOutside(event) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [wrapperRef]);

  const performSearch = async () => {
    setLoading(true);
    try {
      const params = {
        q: query,
        mode: isGlobal ? 'global' : 'local',
        myth_slug: mythSlug || '',
        cat_path: catPath || '', // catPath comes from "*" in router
        article_slug: articleSlug || '',
      };

      const res = await api.get('/api/search/query/', { params });
      setResults(res.data.results);
      setShowDropdown(true);
    } catch (error) {
      console.error("Search failed", error);
    } finally {
      setLoading(false);
    }
  };

  // Helper to generate links based on result type
  const getLink = (item) => {
    const { type, data } = item;
    switch (type) {
      case 'mythology':
        return `/m/${data.myth_slug}`;
      case 'category':
        return `/m/${data.myth_slug}/c/${data.cat_path}`;
      case 'article':
        return `/m/${data.myth_slug}/a/${data.article_slug}`;
      case 'thread':
        return `/thread/${data.thread_id}`; // Assuming separate thread page
      default:
        return '#';
    }
  };

  return (
    <div className="relative group w-full max-w-md" ref={wrapperRef}>
      
      {/* Search Input Container */}
      <div className="relative flex items-center">
        
        {/* Globe Toggle (Left) */}
        <button
          onClick={() => setIsGlobal(!isGlobal)}
          className={`absolute left-1 z-10 p-1.5 rounded-full transition-all duration-300 focus:outline-none 
            ${isGlobal 
              ? 'text-amber-400 bg-amber-900/30 shadow-[0_0_10px_rgba(245,158,11,0.3)]' 
              : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800'
            }`}
          title={isGlobal ? "Global Search Active" : "Switch to Global Search"}
        >
          <Globe className="w-5 h-5" strokeWidth={1.5} />
        </button>

        {/* Input Field */}
        <input 
          type="text" 
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => { if(results.length > 0) setShowDropdown(true); }}
          placeholder={isGlobal ? "Search everything..." : "Search here..."} 
          className="bg-slate-900/80 border border-amber-900/30 text-amber-100 text-sm rounded-full block w-full pl-10 pr-10 py-2 
                     focus:ring-1 focus:ring-amber-500 focus:border-amber-500 outline-none transition-all duration-300 
                     placeholder-amber-700/50 shadow-inner"
        />

        {/* Search Icon / Spinner (Right) */}
        <div className="absolute right-3 text-amber-500/70 pointer-events-none">
          {loading ? (
             <div className="h-4 w-4 animate-spin rounded-full border-2 border-amber-500 border-t-transparent"></div>
          ) : (
             <Search className="w-4 h-4" />
          )}
        </div>
      </div>

      {/* Dropdown Results */}
      {showDropdown && results.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-slate-950/95 backdrop-blur-xl border border-amber-900/50 rounded-2xl shadow-2xl overflow-hidden z-50">
          
          {/* Header */}
          <div className="px-4 py-2 bg-gradient-to-r from-amber-900/20 to-transparent border-b border-amber-900/30 text-[10px] uppercase tracking-widest text-amber-500 font-semibold">
            {isGlobal ? "Global Results" : "Local Results"}
          </div>

          {/* List */}
          <ul className="py-2">
            {results.map((item, index) => (
              <li key={`${item.type}-${item.id}`}>
                <Link 
                  to={getLink(item)}
                  onClick={() => setShowDropdown(false)}
                  className="flex items-center justify-between px-4 py-3 hover:bg-amber-900/20 transition-colors group/item"
                >
                  <div className="flex flex-col">
                    <span className="text-slate-200 font-medium group-hover/item:text-amber-100 transition-colors">
                      {item.title}
                    </span>
                    <span className="text-[10px] uppercase tracking-wider text-slate-500 mt-0.5">
                      {item.type}
                    </span>
                  </div>
                  
                  <ChevronRight className="w-4 h-4 text-slate-600 group-hover/item:text-amber-500 transition-all transform group-hover/item:translate-x-1" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* No Results State */}
      {showDropdown && !loading && query.length >= 2 && results.length === 0 && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-slate-950/95 border border-red-900/30 rounded-2xl shadow-xl p-4 text-center z-50">
          <span className="text-sm text-slate-400">No matches found.</span>
        </div>
      )}
    </div>
  );
}
