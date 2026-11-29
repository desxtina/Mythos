import React, { useEffect, useMemo, useState, useRef } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { api } from "../api/client";
import { useAuth } from '../auth/AuthContext';
import SearchBar from "../components/SearchBar";

// --- Icons ---
const ProfileIcon = ({ className = "w-6 h-6" }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
  </svg>
);

const SendIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
    <path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" />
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

// Reuse Header from previous design (Visual Consistency)
const BreadcrumbNav = ({ mythSlug, categoryPath, articleTitle }) => {
  if (!articleTitle) return null;
  // Simplified breadcrumb for Thread view logic
  return (
      <nav className="flex items-center space-x-2 text-xs uppercase tracking-widest font-medium text-amber-500/60">
        <span>FORUM</span>
        <span className="mx-2 text-amber-800">›</span>
        <span className="text-amber-100 truncate max-w-[200px]">{articleTitle}</span>
      </nav>
  );
};

function Header({ user }) {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-slate-950 border-b border-amber-900/30 shadow-2xl h-24">
      <div className="max-w-7xl mx-auto px-6 h-full relative">
        <div className="flex justify-between items-center h-16 pt-2">
          {/* Profile */}
          <Link to={user ? "/profile" : "/login"} className="text-amber-500 hover:text-amber-200 transition-colors p-2 rounded-full hover:bg-white/5">
             <ProfileIcon />
          </Link>

          {/* Title */}
          <div className="absolute left-1/2 top-4 -translate-x-1/2">
            <h1 className="font-serif text-3xl tracking-[0.3em] font-bold text-transparent bg-clip-text bg-gradient-to-b from-amber-200 via-amber-500 to-amber-800 drop-shadow-sm">
              MYTHOS
            </h1>
          </div>

          {/* Search */}
                <div className="absolute right-6 top-6 z-20 w-64">
        <div className="relative group">
          <div className="hidden sm:block w-64"> 
            <SearchBar />
          </div>
        </div>
      </div>
        </div>
        
        {/* Breadcrumb Area */}
        <div className="absolute bottom-1 left-6 pb-2">
           <BreadcrumbNav articleTitle="Discussion Thread" />
        </div>
      </div>
    </header>
  );
}

// --- Sub-Components ---

// Avatar Component (Scalable)
function Avatar({ username, color, size = "md" }) {
  const initial = (username || "u").slice(0, 1).toUpperCase();
  const safeColor = typeof color === "string" && color.trim().length > 0 ? color : "#71717a"; // zinc-500
  
  const sizeClasses = {
    sm: "h-8 w-8 text-[10px]",
    md: "h-12 w-12 text-sm",
    lg: "h-14 w-14 text-base"
  };

  return (
    <div 
      className={`${sizeClasses[size]} rounded-full border border-slate-900 shadow-md flex items-center justify-center font-bold text-slate-100 z-10 shrink-0`}
      style={{ backgroundColor: safeColor }}
      title={username}
    >
      {initial}
    </div>
  );
}

// Main Post Component (Stadium Shape)
function MainPost({ post, thread }) {
  if (!post) return null;
  const username = post.author?.username || "Unknown Scholar";
  const color = post.author?.profile_color;

  return (
    <div className="relative z-10 mx-auto max-w-3xl">
      <div className="rounded-[3rem] border border-amber-900/40 bg-slate-900 shadow-2xl overflow-hidden relative">
        {/* Subtle background glow */}
        <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-amber-900/10 to-transparent pointer-events-none" />

        <div className="px-10 py-10 relative">
          
          {/* 1. Title */}
          <h1 className="font-serif text-2xl md:text-3xl font-bold text-amber-100 text-center mb-6 tracking-wide">
            {thread.title || "Untitled Discourse"}
          </h1>

          {/* 2. Author Info Row */}
          <div className="flex items-center justify-center gap-3 mb-8">
            <Avatar username={username} color={color} size="md" />
            <div className="flex flex-col">
              <span className="font-bold text-amber-500 text-sm tracking-wider uppercase">{username}</span>
              <span className="text-xs text-slate-500 font-serif italic">Original Poster</span>
            </div>
          </div>

          {/* 3. Body */}
          <div className="prose prose-invert prose-slate max-w-none text-slate-300 leading-relaxed text-lg font-light">
             {post.is_deleted ? (
               <span className="italic text-slate-500">This record has been expunged.</span>
             ) : (
               post.body
             )}
          </div>

          {/* 4. Footer info */}
          <div className="mt-8 pt-6 border-t border-dashed border-slate-800 flex justify-between items-center text-xs font-mono text-slate-500">
             <span>THREAD ID: #{thread.id}</span>
             <div className="flex gap-4">
                <span>{timeAgo(post.created_at)}</span>
                <span className="text-amber-700">{thread.reply_count || 0} REPLIES</span>
             </div>
          </div>
        </div>
      </div>
      
      {/* The Thread Line Origin - Stems from bottom center of main post content to left alignment of replies */}
      <div className="absolute left-[3.5rem] -bottom-12 w-px h-12 bg-gradient-to-b from-transparent via-amber-700/50 to-amber-700"></div>
    </div>
  );
}

// Reply Component (Timeline Node)
function ReplyNode({ post }) {
  const username = post.author?.username || "User";
  const color = post.author?.profile_color;

  return (
    <div className="relative pl-[3.5rem] py-4 group">
       {/* The Icon on the line - Positioned absolutely to sit exactly on the vertical line */}
       <div className="absolute left-[1.5rem] top-6 -translate-x-1/2">
          <Avatar username={username} color={color} size="sm" />
       </div>

       {/* Connection dot on the line */}
       <div className="absolute left-[3.5rem] top-8 w-2 h-px bg-amber-800/50 -ml-px"></div>

       {/* Reply Body */}
       <div className="rounded-xl border border-slate-800/50 bg-slate-900/30 p-4 hover:bg-slate-900/60 hover:border-amber-900/30 transition-all duration-300">
          <div className="flex items-baseline justify-between mb-2">
             <span className="text-sm font-bold text-amber-500/90 mr-2">{username}</span>
             <span className="text-xs font-mono text-slate-600">{timeAgo(post.created_at)}</span>
          </div>
          
          <div className="text-slate-300 text-sm leading-relaxed whitespace-pre-wrap">
            {post.is_deleted ? (
              <span className="italic text-slate-600">Comment deleted.</span>
            ) : (
              post.body
            )}
          </div>
       </div>
    </div>
  );
}

// Fixed Bottom Reply Box
function ReplyBox({ onSubmit, sending, user }) {
  const [body, setBody] = useState("");
  const textareaRef = useRef(null);

  // Auto-resize logic
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 150) + 'px';
    }
  }, [body]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!body.trim()) return;
    onSubmit(body);
    setBody("");
  };

  // If not logged in, return nothing (or a login prompt if desired, but user asked for visibility logic)
  if (!user) return null;

  return (
    <div className="fixed bottom-6 left-0 right-0 flex justify-center z-40 px-4 pointer-events-none">
      <form 
        onSubmit={handleSubmit}
        className="w-full max-w-2xl bg-slate-950/80 backdrop-blur-md border border-amber-500/30 rounded-3xl shadow-[0_0_30px_rgba(0,0,0,0.5)] flex items-end p-2 pointer-events-auto transition-all duration-300 focus-within:border-amber-500/60 focus-within:shadow-[0_0_40px_rgba(245,158,11,0.1)]"
      >
        <textarea
          ref={textareaRef}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Contribute to the archives..."
          className="w-full bg-transparent border-none text-slate-200 placeholder-slate-500 px-4 py-3 max-h-[150px] resize-none focus:ring-0 outline-none text-sm leading-relaxed"
          rows={1}
        />
        <button
          type="submit"
          disabled={sending || !body.trim()}
          className="mb-1 mr-1 p-2 rounded-full bg-amber-700 text-white hover:bg-amber-600 disabled:opacity-50 disabled:bg-slate-800 transition-colors"
        >
          {sending ? (
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <SendIcon />
          )}
        </button>
      </form>
    </div>
  );
}

// --- Main Page ---

export default function ThreadPage() {
  const { threadID } = useParams();
  const { user } = useAuth(); // Assuming this hook provides user object
  const navigate = useNavigate();

  const [order, setOrder] = useState("asc");
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  const [thread, setThread] = useState(null);
  const [mainPost, setMainPost] = useState(null);
  const [replies, setReplies] = useState([]);
  const [sending, setSending] = useState(false);

  // Memoized endpoint
  const endpoint = useMemo(() => `/api/discuss/threads/${threadID}/?order=${order}`, [threadID, order]);

  // Load Data
  const load = async () => {
    // Keep loading state mostly for initial load to prevent flash, but allow background refresh
    if (!thread) setLoading(true);
    setErr("");
    
    try {
      const res = await api.get(endpoint);
      const data = res.data;
      setThread(data.thread);
      setMainPost(data.main_post);
      setReplies(data.replies || []);
    } catch (e) {
      if (e?.response?.status === 403 || e?.response?.status === 401) {
          // If viewing not possible without login (as per prompt), redirect or show error
          setErr("You must be logged in to view these archives.");
      } else {
        setErr(e?.response?.data?.error || e?.message || "Failed to retrieve the scroll.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user) {
        // "without logging in, viewing of this page is not possible"
        navigate('/login'); 
        return;
    }
    load();
  }, [endpoint, user]);

  const handleReplySubmit = async (text) => {
    setSending(true);
    setErr("");
    try {
      const params = new URLSearchParams();
      params.append("body", text);

      await api.post(`/api/discuss/threads/${threadID}/reply/`, params);
      
      // Refresh thread
      await load();
      return true;
    } catch (e) {
      setErr(e?.response?.data?.error || "Failed to engrave your reply.");
      return false;
    } finally {
      setSending(false);
    }
  };

  // Error State
  if (err) return (
    <div className="min-h-screen bg-slate-950 flex flex-col">
      <Header user={user} />
      <div className="flex-1 flex items-center justify-center p-4">
        <div className="border border-red-900/50 bg-red-950/20 p-8 rounded-2xl text-center max-w-md">
           <div className="text-amber-500 text-4xl mb-4">⚠</div>
           <p className="text-red-200">{err}</p>
           <Link to="/" className="mt-4 inline-block text-amber-500 underline">Return to safety</Link>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 font-sans selection:bg-amber-900/50 selection:text-amber-100">
      <Header user={user} />

      <main className="pt-32 pb-40 px-4 max-w-4xl mx-auto">
        
        {loading ? (
           <div className="flex flex-col items-center justify-center py-20 animate-pulse">
              <div className="w-32 h-32 rounded-[2rem] bg-slate-900 border border-amber-900/20 mb-4"></div>
              <div className="text-amber-700 font-serif tracking-widest">UNSEALING ARCHIVES...</div>
           </div>
        ) : (
          <div className="relative">
            
            {/* 1. Main Post Section */}
            <MainPost post={mainPost}  thread={thread} />

            {/* 2. Replies Section (Timeline) */}
            <div className="relative mt-0 max-w-3xl mx-auto">
                {/* The Continuous Vertical Line */}
                {/* Positioned to align with the stem from MainPost and the icons of replies */}
                <div className="absolute left-[3.5rem] top-0 bottom-0 w-px bg-gradient-to-b from-amber-700 via-amber-900/40 to-transparent"></div>

                <div className="pt-8 pb-4">
                   <div className="flex items-center justify-between mb-6 pl-[4.5rem] pr-2">
                      <span className="text-xs font-bold text-amber-600 uppercase tracking-widest">
                         Responses ({replies.length})
                      </span>
                      <button
                        onClick={() => setOrder(o => o === "asc" ? "desc" : "asc")}
                        className="text-[10px] uppercase text-slate-500 hover:text-amber-500 transition-colors border border-slate-800 px-2 py-1 rounded"
                      >
                        {order === "asc" ? "Chronological" : "Newest First"}
                      </button>
                   </div>

                   <div className="space-y-2">
                     {replies.length === 0 ? (
                       <div className="pl-[4.5rem] text-slate-600 italic text-sm">
                         No scholars have debated this yet.
                       </div>
                     ) : (
                       replies.map((reply) => (
                         <ReplyNode key={reply.id} post={reply} />
                       ))
                     )}
                   </div>
                </div>
            </div>
          </div>
        )}
      </main>

      {/* 3. Floating Reply Box */}
      <ReplyBox onSubmit={handleReplySubmit} sending={sending} user={user} />
      
    </div>
  );
}
