import { useEffect, useState, useRef } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { api } from "../api/client";
import { getCSRFToken } from '../lib/csrf';
import { useAuth } from '../auth/AuthContext';
import SearchBar from "../components/SearchBar";

// --- Icons (SVG) ---
const ProfileIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
  </svg>
);

// --- Helpers ---

function timeAgo(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  const diff = Date.now() - d.getTime();
  const sec = Math.floor(diff / 1000);
  if (sec < 60) return `${sec}s ago`;
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min}m ago`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h ago`;
  const days = Math.floor(hr / 24);
  return `${days}d ago`;
}

// Helper to truncate breadcrumbs with dots
const BreadcrumbNav = ({ mythSlug, categoryPath, articleTitle }) => {
  // Construct array of nodes
  const parts = [
    { name: mythSlug, link: `/m/${mythSlug}` },
    ...(categoryPath ? [{ name: categoryPath, link: `/m/${mythSlug}/c/${categoryPath}` }] : []),
    { name: articleTitle, link: null } // Current article
  ];

  // If path is too long (arbitrary logic for "too long"), we slice
  // For this UI, if > 3 items, keep first and last, dot the middle
  let displayParts = parts;
  let hasDots = false;
  
  // Example logic: if we had deep nesting. currently mapping minimal path for demo.
  // In a real heavy nest, you might have [Myth, Cat1, Cat2, Cat3, Article]
  // We would render [Myth, ..., Article]
  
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

function Header({ mythSlug, data }) {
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
          <div className="relative group">
            <div className="hidden sm:block w-64"> 
              <SearchBar />
            </div>
          </div>
        </div>

        {/* Bottom Left: Breadcrumbs */}
        <div className="absolute bottom-1 left-6 pb-2">
          {data && (
            <BreadcrumbNav 
              mythSlug={mythSlug} 
              categoryPath={data.category_path} 
              articleTitle={data.title} 
            />
          )}
        </div>
      </div>
    </header>
  );
}

function ForumPreview({ thread, onClick }) {
  if (!thread) return null;

  return (
    <div 
      onClick={onClick}
      className="group cursor-pointer rounded-[2rem] border border-amber-900/20 bg-slate-900/40 p-5 px-8 hover:border-amber-600/50 hover:bg-slate-800/60 transition-all duration-300 relative overflow-hidden"
    >
      {/* Decorative brass gradient line on hover */}
      <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-amber-700 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

      <div className="mb-2">
        <h3 className="font-serif text-lg text-amber-100 mb-1 group-hover:text-amber-400 transition-colors">
          {thread.title || "Untitled Discussion"}
        </h3>
        <p className="text-sm text-slate-400 line-clamp-2 font-light leading-relaxed">
          {thread.preview || "No preview available"}
        </p>
      </div>
      
      <div className="flex items-center justify-between text-xs mt-3 pt-3 border-t border-white/5">
        <span className="text-slate-500 font-mono">
          {timeAgo(thread.created_at)}
        </span>
        <div className="flex items-center gap-4">
          <span className="text-amber-600/80 font-medium">
            {thread.reply_count} {thread.reply_count === 1 ? 'Reply' : 'Replies'}
          </span>
          <span className="text-slate-600 font-mono">
            ID: {thread.id}
          </span>
        </div>
      </div>
    </div>
  );
}

function CreateThreadButton({ articleId, onThreadCreated }) {
  const [isOpen, setIsOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    const threadTitle = title.trim();
    const content = text.trim();
    
    if (!content) {
      setError("Discussion content is required");
      return;
    }
    
    if (!threadTitle) {
      setError("Please give your discussion a title");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const csrfToken = getCSRFToken();
      
      if (!csrfToken) throw new Error("CSRF token not found. Please refresh the page.");

      const requestData = {
        article_id: articleId,
        thread_type: 'article',
        title: threadTitle,
        body: content
      };

      await api.post("/api/discuss/threads/create/", requestData, {
        headers: {
          'X-CSRFToken': csrfToken,
          'Content-Type': 'application/json'
        }
      });

      setTitle("");
      setText("");
      setIsOpen(false);
      if (onThreadCreated) onThreadCreated();
      
    } catch (err) {
      setError(err.response?.data?.error || err.message || "Failed to create discussion");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className={`transition-all duration-300 ${isOpen ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'} absolute bottom-16 right-0 left-0 z-20`}>
          <div className="max-w-2xl mx-auto rounded-xl border border-amber-900/40 bg-slate-950 p-6 shadow-2xl shadow-black">
            <div className="mb-4 text-sm font-serif text-amber-500 border-b border-white/5 pb-2">
              NEW THREAD
            </div>
            
            {error && (
              <div className="mb-3 rounded border border-red-900/60 bg-red-950/30 p-2 text-xs text-red-200">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Subject..."
                className="w-full rounded bg-slate-900/60 border border-slate-800 px-4 py-3 text-sm text-slate-100 outline-none focus:border-amber-700/50 placeholder-slate-600 transition-colors"
                autoFocus
                maxLength={200}
              />
              
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                rows={4}
                placeholder="Your thoughts..."
                className="w-full rounded bg-slate-900/60 border border-slate-800 px-4 py-3 text-sm text-slate-100 outline-none focus:border-amber-700/50 placeholder-slate-600 transition-colors resize-none"
              />

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="px-4 py-2 text-xs text-slate-400 hover:text-slate-200 transition-colors"
                  disabled={loading}
                >
                  DISCARD
                </button>
                <button
                  type="submit"
                  disabled={loading || !text.trim() || !title.trim()}
                  className="rounded-full bg-amber-700 hover:bg-amber-600 text-white px-6 py-2 text-xs font-bold tracking-wide uppercase transition-colors disabled:opacity-50"
                >
                  {loading ? "POSTING..." : "POST"}
                </button>
              </div>
            </form>
          </div>
      </div>

      {/* Floating Action Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`
          absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2
          w-14 h-14 rounded-full 
          bg-gradient-to-br from-amber-500 to-amber-700 
          text-slate-950 shadow-[0_0_20px_rgba(245,158,11,0.3)] 
          flex items-center justify-center 
          hover:scale-110 hover:brightness-110 transition-all duration-300 z-30
          border-4 border-slate-950
        `}
        aria-label="Start new discussion"
      >
        <span className={`text-3xl font-light leading-none transition-transform duration-300 ${isOpen ? 'rotate-45' : 'rotate-0'}`}>
          +
        </span>
      </button>
    </>
  );
}

function LoginRequiredMessage() {
  return (
    <div className="rounded-[2rem] border border-slate-800 bg-slate-900/20 p-10 text-center backdrop-blur-sm">
      <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-slate-900 border border-amber-900/30 mb-6">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
        </svg>
      </div>
      <h3 className="text-xl font-serif text-amber-100 mb-2">The Archive is Protected</h3>
      <p className="text-slate-400 mb-8 max-w-md mx-auto font-light">
        Sign in to access the scholar's discussions and contribute your own research to the archives.
      </p>
      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <Link
          to="/login"
          className="inline-flex items-center justify-center px-8 py-3 rounded-full bg-amber-700 text-white text-sm font-bold tracking-wide hover:bg-amber-600 transition-colors shadow-lg shadow-amber-900/20"
        >
          ACCESS ARCHIVES
        </Link>
        <Link
          to="/signup"
          className="inline-flex items-center justify-center px-8 py-3 rounded-full border border-slate-700 text-slate-300 text-sm font-bold tracking-wide hover:border-amber-700/50 hover:text-amber-100 transition-colors"
        >
          INITIATE
        </Link>
      </div>
    </div>
  );
}

// --- Main Page Component ---

export default function ArticleDetail() {
  const { mythSlug, articleSlug } = useParams();
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const [data, setData] = useState(null);
  const [err, setErr] = useState("");
  const [forums, setForums] = useState([]);
  const [loadingForums, setLoadingForums] = useState(false);
  const [forumError, setForumError] = useState("");
  const [sortOrder, setSortOrder] = useState("desc");

  // Load article
  useEffect(() => {
    let alive = true;
    api
      .get(`/api/mythologies/${encodeURIComponent(mythSlug)}/articles/${encodeURIComponent(articleSlug)}/`)
      .then((res) => {
        if (!alive) return;
        setData(res.data);
      })
      .catch((e) => {
        if (!alive) return;
        setErr(e?.message || "Failed to load article.");
      });
    return () => {
      alive = false;
    };
  }, [mythSlug, articleSlug]);

  // Load forums
  const loadForums = async () => {
    if (!data?.id || !user) return;
    setLoadingForums(true);
    setForumError("");
    try {
      const response = await api.get(`/api/discuss/article/${data.id}/threads/?order=${sortOrder}`);
      setForums(response.data.threads || []);
    } catch (error) {
      setForumError(error.response?.data?.error || error.message || "Failed to load discussions");
      setForums([]);
    } finally {
      setLoadingForums(false);
    }
  };

  useEffect(() => {
    if (data?.id && user) {
      loadForums();
    } else {
      setForums([]);
    }
  }, [data?.id, sortOrder, user]);

  const handleThreadClick = (threadId) => {
    if (!user) {
      navigate('/login');
      return;
    }
    navigate(`/threads/${threadId}`);
  };

  if (err) return <div className="min-h-screen bg-slate-950 flex items-center justify-center text-amber-500">{err}</div>;
  if (!data || authLoading) return <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-500 font-serif animate-pulse">Consulting the Archives...</div>;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 selection:bg-amber-900/50 selection:text-amber-100 font-sans pb-20">
      
      <Header mythSlug={mythSlug} data={data} />

      <main className="max-w-[1400px] mx-auto px-4 pt-32 grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-12">
        
        {/* --- LEFT SIDEBAR (Siblings) --- */}
        <aside className="hidden lg:block space-y-6">
          <div className="sticky top-32">
            <h3 className="text-xs font-bold text-amber-600 uppercase tracking-widest mb-4 pl-2 border-l-2 border-amber-800">
              Other articles in this category
            </h3>
            <ul className="space-y-1">
              {/* Note: Logic strictly followed. If data.siblings existed, we would map them here. 
                  Since user asked for the visual placement but data isn't in the snippet:
                  We render the container. If data has siblings, replace this comment with the map.
              */}
              {data.siblings && data.siblings.length > 0 ? (
                data.siblings.map(sibling => (
                   <li key={sibling.slug}>
                     <Link to={`/m/${mythSlug}/a/${sibling.slug}`} className="block px-3 py-2 text-sm text-slate-400 hover:text-amber-200 hover:bg-white/5 rounded transition-colors truncate">
                       {sibling.title}
                     </Link>
                   </li>
                ))
              ) : (
                <li className="px-3 py-2 text-xs text-slate-600 italic">No other articles.</li>
              )}
            </ul>
          </div>
        </aside>

        {/* --- MAIN CONTENT AREA --- */}
        <div className="space-y-12">
          
          {/* Article Block */}
          <article className="relative">
            {/* Infobox Placeholder: 
                The prompt asks for Infobox to be Top Right and text wrap around it.
                This assumes content is rendered via dangerouslySetInnerHTML.
                If data.infobox exists as a separate component, render it here.
                Otherwise, this logic relies on the HTML content having an element that can float.
            */}
            

            <h1 className="text-4xl text-center md:text-5xl font-serif font-bold text-amber-100 mb-8 border-b border-amber-900/30 pb-6">
              {data.title}
            </h1>

            {/* Content Render */}
            <div 
              className="ck-content prose prose-invert prose-slate max-w-none 
                prose-headings:font-serif prose-headings:text-amber-100 
                prose-a:text-amber-500 prose-a:no-underline hover:prose-a:underline
                prose-blockquote:border-amber-700 prose-blockquote:bg-slate-900/50 prose-blockquote:py-1
                [&_.infobox]:float-right [&_.infobox]:ml-6 [&_.infobox]:mb-4 [&_.infobox]:w-80 [&_.infobox]:bg-slate-900 [&_.infobox]:border [&_.infobox]:border-amber-900/50 [&_.infobox]:p-4 [&_.infobox]:rounded
              "
              dangerouslySetInnerHTML={{ __html: data.body_markdown || data.body || "" }}
            />

            {/* Footer: Source & Tags */}
            <div className="mt-12 pt-6 border-t border-dashed border-slate-800 flex flex-wrap gap-4 items-center justify-between">
              <div className="flex gap-2">
                {data.tags && data.tags.map(tag => (
                  <span key={tag} className="text-xs bg-slate-900 text-slate-400 px-2 py-1 rounded border border-slate-800">#{tag}</span>
                ))}
              </div>
              {data.source && (
                 <div className="text-sm text-slate-500 italic">
                   Source: <span className="text-slate-400">{data.source}</span>
                 </div>
              )}
            </div>
          </article>

          {/* --- DISCUSSION SECTION --- */}
          {user && (
            <section className="relative rounded-3xl border border-amber-900/20 bg-gradient-to-b from-slate-900/50 to-slate-950/80 p-1 pb-16">
              
              <div className="p-8 pb-4 flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-serif text-amber-100">Discourse</h2>
                  <p className="text-sm text-slate-500 mt-1">Scholarly commentary on {data.title}</p>
                </div>
                
                <button
                  onClick={() => setSortOrder(sortOrder === "desc" ? "asc" : "desc")}
                  className="text-xs font-bold uppercase tracking-wider text-amber-700 hover:text-amber-500 transition-colors"
                >
                  {sortOrder === "desc" ? "Newest ▼" : "Oldest ▲"}
                </button>
              </div>

              <div className="px-4 space-y-4 min-h-[200px]">
                {forumError && (
                  <div className="text-red-400 bg-red-950/20 p-4 rounded text-center text-sm border border-red-900/30">{forumError}</div>
                )}
                
                {loadingForums ? (
                  <div className="flex justify-center py-12">
                    <div className="w-8 h-8 border-2 border-amber-700 border-t-transparent rounded-full animate-spin"></div>
                  </div>
                ) : forums.length === 0 ? (
                  <div className="text-center py-12 opacity-50">
                    <div className="text-4xl mb-2 text-slate-700">❖</div>
                    <p className="text-slate-500 font-serif italic">The scroll is blank. Be the first to write.</p>
                  </div>
                ) : (
                  forums.map((thread) => (
                    <ForumPreview
                      key={thread.id}
                      thread={thread}
                      onClick={() => handleThreadClick(thread.id)}
                    />
                  ))
                )}
              </div>

              {/* Floating Create Button Area */}
              <div className="absolute bottom-0 left-0 right-0 h-10 flex justify-center translate-y-1/2 z-20">
                 <CreateThreadButton articleId={data.id} onThreadCreated={loadForums} />
              </div>

            </section>
          )}

          {/* Login Gate */}
          {!user && (
            <section className="mt-12">
              <LoginRequiredMessage />
            </section>
          )}

        </div>
      </main>
    </div>
  );
}
