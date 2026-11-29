import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Search, User, ChevronRight } from "lucide-react";
import { api } from "../api/client";
import { getCSRFToken } from '../lib/csrf';
import { useAuth } from '../auth/AuthContext';
import SearchBar from "../components/SearchBar";


const ProfileIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
  </svg>
);

// A default placeholder if the API doesn't provide an image
const DEFAULT_BG = "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?q=80&w=2568&auto=format&fit=crop";


// Helper to truncate breadcrumbs with dots
const BreadcrumbNav = ({home, cur}) => {
  // Construct array of nodes
  const parts = [
    { name: home, link: `/` },
    { name: cur, link: null }
  ];

  let displayParts = parts;  
  
  
  return (
    <nav className="flex items-center space-x-2 text-xs uppercase tracking-widest font-medium text-amber-500/60">
      {displayParts.map((part, idx) => {
        const isLast = idx === displayParts.length - 1;
        return (
          <div key={idx} className="flex items-center">
            {idx > 0 && <span className="mx-2 text-amber-800">›</span>}
            {part.link ? (
              <Link 
                to={part.link} 
                className="hover:text-amber-300 transition-colors duration-200"
              >
                {part.name}
              </Link>
            ) : (
              <span className="text-amber-100">{part.name}</span>
            )}
          </div>
        );
      })}
    </nav>
  );
};

// --- Components ---

function Header() {
  const { user } = useAuth();
  
  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-slate-950 border-b border-amber-900/30 shadow-2xl h-24">
      <div className="max-w-7xl mx-auto px-6 h-full relative">
        {/* Top Row: Profile, Title, Search */}
        <div className="flex justify-between items-center h-16 pt-2">
          
          {/* Left: Profile */}
          <Link to={user ? "/profile" : "/login"} className="text-amber-500 hover:text-amber-200 transition-colors p-2 rounded-full hover:bg-white/5">
             <ProfileIcon />
          </Link>

          {/* Center: Title */}
          <div className="absolute left-1/2 top-4 -translate-x-1/2">
            <h1 className="font-serif text-3xl tracking-[0.3em] font-bold text-transparent bg-clip-text bg-gradient-to-b from-amber-200 via-amber-500 to-amber-800 drop-shadow-sm">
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
          {<BreadcrumbNav
          home="Home"
          cur="Mythologies"/>}
        </div>
      </div>
    </header>
  );
}


export default function MythologiesList() {
  const [items, setItems] = useState([]);
  const [err, setErr] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const { user, loading: authLoading } = useAuth();

  useEffect(() => {
    let alive = true;
    api
      .get("/api/mythologies/")
      .then((res) => {
        if (!alive) return;
        setItems(res.data.results || []);
        setIsLoading(false);
      })
      .catch((e) => {
        if (!alive) return;
        setErr(e?.message || "Failed to load mythologies.");
        setIsLoading(false);
      });
    return () => {
      alive = false;
    };
  }, []);

  return (
    <div className="min-h-screen w-full bg-slate-950 text-slate-200 selection:bg-amber-500/30">
      
      {/* --- HEADER SECTION (Consistent with ArticleDetail) --- */}
      <Header />

      {/* --- MAIN CONTENT --- */}
      <main className="mx-auto max-w-5xl px-6 py-10 pt-32">
        
        {/* Error State */}
        {err && (
          <div className="mb-8 rounded border border-red-900/50 bg-red-950/20 p-4 text-center text-red-400">
            {err}
          </div>
        )}

        {/* Loading State */}
        {isLoading && (
          <div className="flex justify-center py-20">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-amber-500 border-t-transparent"></div>
          </div>
        )}

        {/* List of Stadium Cards */}
        <ul className="flex flex-col gap-8">
          {items.map((m) => {
            // Use API image or fallback
            const bgImage = m.header_image || m.image || DEFAULT_BG;

            return (
              <li key={m.slug} className="w-full">
                <Link
                  to={`/m/${m.slug}`}
                  className="group relative block h-48 w-full overflow-hidden rounded-[4rem] border border-amber-500/20 bg-slate-900 shadow-lg transition-all duration-500 hover:border-amber-500/50 hover:shadow-[0_0_25px_rgba(245,158,11,0.15)]"
                >
                  {/* 1. Background Image */}
                  <div
                    className="absolute inset-0 z-0 bg-cover bg-center transition-all duration-700 ease-out will-change-transform group-hover:scale-110 group-hover:blur-[2px]"
                    style={{ backgroundImage: `url(${bgImage})` }}
                  >
                    {/* Dark Gradient Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-950/40 to-slate-950/30" />
                  </div>

                  {/* 2. Content Container */}
                  <div className="relative z-10 flex h-full items-center px-12 sm:px-16">
                    
                    {/* Left: Mythology Name */}
                    {/* Wrapper has the blur effect around the name */}
                    <div className="overflow-hidden rounded-xl backdrop-blur-md transition-all duration-500">
                      <h2 className="bg-slate-900/40 px-6 py-2 text-4xl font-serif uppercase tracking-widest text-slate-100 transition-transform duration-500 group-hover:scale-110 group-hover:text-amber-100">
                        {m.name}
                      </h2>
                    </div>

                    {/* Center: The Arrow */}
                    {/* Absolute centered initially, moves right on hover */}
                    <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 transform transition-transform duration-500 ease-out group-hover:translate-x-20">
                      <ChevronRight className="h-12 w-12 text-amber-500/80 drop-shadow-md transition-colors group-hover:text-amber-400" />
                    </div>

                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </main>
    </div>
  );
}
