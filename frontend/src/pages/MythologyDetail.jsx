import React, { useEffect, useState, useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import { api } from "../api/client";
import { useAuth } from '../auth/AuthContext';
import SearchBar from "../components/SearchBar";

// --- ICONS ---
const ProfileIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
  </svg>
);

const SearchIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 text-amber-500/70">
    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
  </svg>
);

// --- HEADER COMPONENTS ---

const BreadcrumbNav = ({ mythTitle }) => {
  // Structure: Home > Mythologies > CurrentMyth
  return (
    <nav className="flex items-center space-x-2 text-xs uppercase tracking-widest font-medium text-amber-500/60">
      {/* Level 1: Home */}
      <div className="flex items-center">
        <Link to="/" className="hover:text-amber-300 transition-colors duration-200">
          Home
        </Link>
      </div>

      <span className="text-amber-800">›</span>

      {/* Level 2: Mythologies List */}
      <div className="flex items-center">
        <Link to="/mythologies" className="hover:text-amber-300 transition-colors duration-200">
          Mythologies
        </Link>
      </div>

      <span className="text-amber-800">›</span>

      {/* Level 3: Current Page */}
      <div className="flex items-center">
        <span className="text-amber-100">{mythTitle || "Loading..."}</span>
      </div>
    </nav>
  );
};

function Header({ mythTitle }) {
  const { user } = useAuth();
  
  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-slate-950/95 backdrop-blur-md border-b border-amber-900/30 shadow-2xl h-24">
      <div className="max-w-7xl mx-auto px-6 h-full relative">
        {/* Top Row: Profile, Title, Search */}
        <div className="flex justify-between items-center h-16 pt-2">
          
          {/* Left: Profile */}
          <Link to={user ? "/profile" : "/login"} className="text-amber-500 hover:text-amber-200 transition-colors p-2 rounded-full hover:bg-white/5">
             <ProfileIcon />
          </Link>

          {/* Center: Title */}
          <div className="absolute left-1/2 top-4 -translate-x-1/2">
            <h1 className="font-serif text-3xl tracking-[0.3em] font-bold text-transparent bg-clip-text bg-gradient-to-b from-amber-200 via-amber-500 to-amber-800 drop-shadow-sm select-none">
              MYTHOS
            </h1>
          </div>

          {/* Right: Search */}
                <div className="absolute right-6 top-6 z-20 w-64">
        <div className="relative group">
          <div className="hidden sm:block w-64"> 
            <SearchBar />
          </div>
        </div>
      </div>
        </div>

        {/* Bottom Left: Breadcrumbs */}
        <div className="absolute bottom-1 left-6 pb-2">
          <BreadcrumbNav mythTitle={mythTitle} />
        </div>
      </div>
    </header>
  );
}

// --- MAIN PAGE COMPONENT ---

export default function MythologyDetail() {
  const { mythSlug } = useParams();
  const [data, setData] = useState(null);
  const [err, setErr] = useState("");
  const [sortOrder, setSortOrder] = useState("alpha"); // alpha, newest, oldest

  useEffect(() => {
    let alive = true;
    api
      .get(`/api/mythologies/${encodeURIComponent(mythSlug)}/`)
      .then((res) => {
        if (!alive) return;
        setData(res.data);
      })
      .catch((e) => {
        if (!alive) return;
        setErr(e?.message || "Failed to load.");
      });
    return () => {
      alive = false;
    };
  }, [mythSlug]);

  // Sorting Logic
  const sortedCategories = useMemo(() => {
    if (!data || !data.top_categories) return [];
    
    // Create a copy to sort
    const cats = [...data.top_categories];

    switch (sortOrder) {
      case "newest":
        // Assuming there is an ID or Date. If not, we fallback to ID (higher ID = newer)
        return cats.sort((a, b) => (b.id || 0) - (a.id || 0));
      case "oldest":
        return cats.sort((a, b) => (a.id || 0) - (b.id || 0));
      case "alpha":
      default:
        return cats.sort((a, b) => a.title.localeCompare(b.title));
    }
  }, [data, sortOrder]);

  if (err) return <div className="mt-32 mx-auto max-w-2xl rounded border border-red-900 bg-red-950 p-4 text-center text-red-200">{err}</div>;
  if (!data) return (
     <div className="flex h-screen w-full items-center justify-center bg-slate-950">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-amber-500 border-t-transparent"></div>
     </div>
  );

  return (
    <div className="min-h-screen w-full bg-slate-950 text-slate-200 selection:bg-amber-500/30">
      
      <Header mythTitle={data.name} />

      <main className="mx-auto max-w-5xl px-6 pt-32 pb-20">
        
        {/* 1. Description Section */}
        <section className="animate-fade-in-up">
          <h1 className="mb-6 font-serif text-5xl text-center font-bold uppercase tracking-widest text-slate-100">
            {data.name}
          </h1>
          {data.description && (
            <div className="max-w-none text-lg leading-relaxed text-slate-300">
              {data.description}
            </div>
          )}
        </section>

        {/* 2. Thin Separator Line */}
        <div className="my-10 h-px w-full bg-gradient-to-r from-transparent via-amber-700/40 to-transparent" />

        {/* 3. Categories Control Bar */}
        <div className="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            
            {/* Left: Label */}
            <h2 className="font-serif text-2xl font-medium tracking-wide text-amber-500">
              Categories
            </h2>

            {/* Right: Sort Dropdown */}
            <div className="relative">
              <select
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                className="appearance-none rounded-full border border-amber-900/50 bg-slate-900 py-2 pl-5 pr-10 text-sm font-medium text-amber-100 shadow-lg focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500 cursor-pointer hover:bg-slate-800 transition-colors"
              >
                <option value="alpha">Alphabetical</option>
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
              </select>
              {/* Custom Arrow Icon Overlay */}
              <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-amber-500">
                <ChevronDown className="h-4 w-4" />
              </div>
            </div>
        </div>

        {/* 4. Categories Grid (Fill first column, then second) */}
        {/* CSS 'columns-1 sm:columns-2' creates a masonry-like text column layout where items fill vertically first */}
        <div className="columns-1 gap-6 space-y-6 sm:columns-2">
          {sortedCategories.map((c) => (
            <Link
              key={c.path}
              to={`/m/${mythSlug}/c/${c.path}`}
              className="group inline-block w-full break-inside-avoid"
            >
              <div className="relative flex h-20 w-full items-center justify-center overflow-hidden rounded-[3rem] border border-amber-500/20 bg-slate-900/60 shadow-md transition-all duration-300 hover:border-amber-500/60 hover:bg-slate-800 hover:shadow-[0_0_20px_rgba(245,158,11,0.2)]">
                
                {/* Background Decoration (optional subtle glow) */}
                <div className="absolute inset-0 bg-gradient-to-br from-blue-900/10 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                
                {/* Category Name */}
                <span className="relative z-10 text-xl font-bold font-serif uppercase tracking-widest text-slate-300 transition-all duration-300 group-hover:scale-110 group-hover:text-amber-200 group-hover:drop-shadow-[0_0_8px_rgba(252,211,77,0.6)]">
                  {c.name}
                </span>

              </div>
            </Link>
          ))}
          
          {sortedCategories.length === 0 && (
            <div className="col-span-full py-10 text-center text-slate-500 italic">
              No categories found.
            </div>
          )}
        </div>

      </main>
    </div>
  );
}
