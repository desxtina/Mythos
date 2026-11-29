import React, { useEffect, useState, useRef } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { api } from "../api/client"; 

// --- Icons ---
const ArrowLeftIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
    <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
  </svg>
);

const CheckIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
  </svg>
);

const LockClosedIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
    <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
  </svg>
);

const ArrowRightOnRectangleIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9" />
  </svg>
);

// --- Components ---

// Header (Reused & Adapted)
function Header({ breadcrumb }) {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-slate-950 border-b border-amber-900/30 shadow-2xl h-24">
      <div className="max-w-7xl mx-auto px-6 h-full relative">
        <div className="flex justify-center items-center h-16 pt-2">
          {/* Title */}
          <div className="absolute left-1/2 top-4 -translate-x-1/2">
            <h1 className="font-serif text-3xl tracking-[0.3em] font-bold text-transparent bg-clip-text bg-gradient-to-b from-amber-200 via-amber-500 to-amber-800 drop-shadow-sm">
              MYTHOS
            </h1>
          </div>
        </div>
        
        {/* Breadcrumb Area */}
        <div className="absolute bottom-1 left-6 pb-2">
           <nav className="flex items-center space-x-2 text-xs uppercase tracking-widest font-medium text-amber-500/60">
             <span>{breadcrumb}</span>
             <span className="mx-2 text-amber-800">›</span>
             <span className="text-amber-100">Profile</span>
           </nav>
        </div>
      </div>
    </header>
  );
}

// Styled Input Box
function ProfileField({ label, value, onChange, placeholder, type = "text", error }) {
    const [isEditing, setIsEditing] = useState(false);
    const inputRef = useRef(null);
  
    useEffect(() => {
      if (isEditing && inputRef.current) {
        inputRef.current.focus();
      }
    }, [isEditing]);
  
    return (
      <div className="group relative">
        <label className="block text-xs font-bold text-amber-600 uppercase tracking-wider mb-2 ml-1">
          {label}
        </label>
        
        <div 
          onClick={() => setIsEditing(true)}
          className={`
            relative w-full rounded-xl bg-slate-900 border transition-all duration-300 overflow-hidden
            ${error ? 'border-red-900/80 shadow-[0_0_15px_rgba(127,29,29,0.2)]' : 'border-amber-900/30 hover:border-amber-600/50 hover:shadow-[0_0_15px_rgba(245,158,11,0.1)]'}
          `}
        >
            {isEditing ? (
                <input
                    ref={inputRef}
                    type={type}
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    onBlur={() => setIsEditing(false)}
                    placeholder={placeholder}
                    className="w-full bg-transparent px-4 py-3 text-slate-100 placeholder-slate-600 outline-none font-sans text-lg focus:bg-slate-800/50"
                />
            ) : (
                <div className="w-full px-4 py-3 text-lg cursor-pointer min-h-[3.25rem] flex items-center">
                    {value ? (
                        <span className="text-slate-200">{value}</span>
                    ) : (
                        <span className="text-amber-900/40 italic text-sm">{placeholder}</span>
                    )}
                </div>
            )}
            
            {/* Corner Accent */}
            <div className="absolute top-0 right-0 w-3 h-3 border-t border-r border-amber-600/40 rounded-tr-sm pointer-events-none"></div>
        </div>
        {error && <p className="text-red-400 text-xs mt-1 ml-1 font-mono">{error}</p>}
      </div>
    );
  }

// --- Main Page Component ---

export default function Profile() {
  const navigate = useNavigate();
  const location = useLocation();
  
  // --- State ---
  const [loading, setLoading] = useState(true);
  const [initialData, setInitialData] = useState(null); 
  
  const [formData, setFormData] = useState({
    username: "",
    first_name: "",
    last_name: "",
    email: "",
    profile_color: "#777777",
    role: "user"
  });

  // Password Flow State
  const [pwState, setPwState] = useState({
    mode: 'idle', // 'idle' | 'verifying' | 'changing'
    current: '',
    new1: '',
    new2: '',
    error: ''
  });
  const [verifyingPw, setVerifyingPw] = useState(false);

  // Validation State
  const [isDirty, setIsDirty] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [globalError, setGlobalError] = useState("");

  const previousPathName = "PREVIOUS PAGE"; 

  // --- Effects ---

  useEffect(() => {
    loadProfile();
  }, []);

  useEffect(() => {
     if (!initialData) return;
     const formChanged = 
        formData.username !== initialData.username ||
        formData.first_name !== initialData.first_name ||
        formData.last_name !== initialData.last_name ||
        formData.email !== initialData.email;
    
    const pwChanged = pwState.mode === 'changing' && pwState.new1 && pwState.new2;

    setIsDirty(formChanged || pwChanged);
  }, [formData, pwState, initialData]);

  // --- Actions ---

  const loadProfile = async () => {
    try {
      const res = await api.get("/api/auth/profile/");
      setFormData(res.data);
      setInitialData(res.data);
      setLoading(false);
    } catch (e) {
      setGlobalError("Failed to load profile connection.");
      setLoading(false);
    }
  };

  const handleVerifyPassword = async () => {
    setVerifyingPw(true);
    setPwState(prev => ({ ...prev, error: '' }));
    
    try {
        await api.post("/api/auth/login/", {
            username: formData.username,
            password: pwState.current
        });
        setPwState(prev => ({ ...prev, mode: 'changing' }));
    } catch (e) {
        setPwState(prev => ({ ...prev, error: 'Incorrect password.' }));
    } finally {
        setVerifyingPw(false);
    }
  };

  const handleSave = async () => {
    if (!isValid || isSaving) return;
    setIsSaving(true);
    setGlobalError("");

    try {
        const profileChanged = 
            formData.username !== initialData.username ||
            formData.first_name !== initialData.first_name ||
            formData.last_name !== initialData.last_name ||
            formData.email !== initialData.email;

        if (profileChanged) {
            const res = await api.put("/api/auth/profile/", {
                username: formData.username,
                first_name: formData.first_name,
                last_name: formData.last_name,
                email: formData.email,
            });
            setInitialData(res.data); 
        }

        if (pwState.mode === 'changing') {
            await api.post("/api/auth/password/", {
                current_password: pwState.current,
                new_password1: pwState.new1,
                new_password2: pwState.new2
            });
            setPwState({ mode: 'idle', current: '', new1: '', new2: '', error: '' });
        }

        setIsSaving(false);
        navigate(-1)
    } catch (e) {
        setIsSaving(false);
        const errData = e.response?.data;
        let msg = "Failed to update profile.";
        if (errData) {
            msg = Object.values(errData).flat().join(" ");
        }
        setGlobalError(msg);
    }
  };

  const handleBack = () => {
     setFormData(initialData);
     setPwState({ mode: 'idle', current: '', new1: '', new2: '', error: '' });
     navigate(-1);
  };

  // --- Helpers ---

  const isProfileValid = 
    formData.username?.trim() && 
    formData.first_name?.trim() && 
    formData.last_name?.trim() && 
    formData.email?.trim();

  const isPasswordValid = 
    pwState.mode !== 'changing' || 
    (pwState.new1.length > 0 && pwState.new1 === pwState.new2);

  const isValid = isProfileValid && isPasswordValid;

  const wasInitiallyValid = initialData && 
    initialData.username && 
    initialData.first_name && 
    initialData.last_name && 
    initialData.email;

  const renderPasswordSection = () => {
    if (pwState.mode === 'idle') {
        return (
             <div className="group relative">
                <label className="block text-xs font-bold text-amber-600 uppercase tracking-wider mb-2 ml-1">
                  Password
                </label>
                <div 
                  onClick={() => setPwState({ ...pwState, mode: 'verifying' })}
                  className="w-full rounded-xl bg-slate-900 border border-amber-900/30 hover:border-amber-600/50 hover:shadow-[0_0_15px_rgba(245,158,11,0.1)] px-4 py-3 cursor-pointer transition-all duration-300 flex items-center justify-between"
                >
                    <span className="text-amber-500 text-2xl tracking-widest leading-none mt-1">••••••••••</span>
                    <LockClosedIcon />
                </div>
             </div>
        );
    }

    if (pwState.mode === 'verifying') {
        return (
            <div className="space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
                <div className="group relative">
                    <label className="block text-xs font-bold text-amber-600 uppercase tracking-wider mb-2 ml-1">
                        Current Password
                    </label>
                    <div className="relative flex items-center">
                        <input
                            autoFocus
                            type="password"
                            value={pwState.current}
                            onChange={(e) => setPwState({ ...pwState, current: e.target.value, error: '' })}
                            onKeyDown={(e) => e.key === 'Enter' && handleVerifyPassword()}
                            placeholder="Enter current password to unlock..."
                            className="w-full rounded-xl bg-slate-900 border border-amber-500/50 px-4 py-3 text-slate-100 placeholder-slate-600 outline-none focus:bg-slate-800/50 focus:shadow-[0_0_15px_rgba(245,158,11,0.2)]"
                        />
                        <button 
                            onClick={handleVerifyPassword}
                            disabled={!pwState.current || verifyingPw}
                            className="absolute right-2 p-2 bg-amber-700/20 hover:bg-amber-600/40 rounded-lg text-amber-500 transition-colors disabled:opacity-0"
                        >
                            {verifyingPw ? <div className="w-5 h-5 border-2 border-amber-500 border-t-transparent rounded-full animate-spin"/> : <CheckIcon />}
                        </button>
                    </div>
                    {pwState.error && <p className="text-red-400 text-xs mt-1 ml-1">{pwState.error}</p>}
                    <button 
                        onClick={() => setPwState({ ...pwState, mode: 'idle', current: '', error: '' })}
                        className="text-[10px] text-slate-500 underline mt-1 ml-1 hover:text-slate-300"
                    >
                        Cancel
                    </button>
                </div>
            </div>
        );
    }

    // Mode: changing
    return (
        <div className="space-y-4 p-6 rounded-2xl bg-slate-900/50 border border-amber-900/30 animate-in zoom-in-95 duration-300">
             <div className="flex items-center justify-between mb-2">
                 <span className="text-xs font-bold text-amber-500 uppercase tracking-widest">Update Credentials</span>
                 <button 
                    onClick={() => setPwState({ mode: 'idle', current: '', new1: '', new2: '', error: '' })}
                    className="text-xs text-slate-500 hover:text-slate-300"
                 >
                    Cancel
                 </button>
             </div>
             
             {/* Read-only Current Pw visual */}
             <div className="opacity-50 pointer-events-none">
                <ProfileField label="Current Password" value="••••••••••" />
             </div>

             <div className="grid gap-4 md:grid-cols-2">
                 <ProfileField 
                    label="New Password" 
                    type="password" 
                    value={pwState.new1} 
                    onChange={(val) => setPwState(p => ({...p, new1: val}))} 
                    placeholder="New secret..."
                />
                 <ProfileField 
                    label="Confirm Password" 
                    type="password" 
                    value={pwState.new2} 
                    onChange={(val) => setPwState(p => ({...p, new2: val}))} 
                    placeholder="Repeat secret..."
                    error={pwState.new1 !== pwState.new2 && pwState.new2 ? "Passwords do not match" : null}
                />
             </div>
        </div>
    );
  };


  if (loading) {
      return <div className="min-h-screen bg-slate-950 flex items-center justify-center text-amber-600 animate-pulse">Retrieving Profile...</div>;
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 font-sans selection:bg-amber-900/50 selection:text-amber-100">
      <Header breadcrumb={previousPathName} />

      {/* Back Button - Only shows if profile was initially valid */}
      {wasInitiallyValid && (
          <button 
            onClick={handleBack}
            className="fixed top-28 left-6 group flex items-center space-x-2 text-slate-500 hover:text-amber-500 transition-colors z-40"
          >
            <div className="p-2 rounded-full border border-slate-800 bg-slate-900 group-hover:border-amber-600/50 transition-colors">
                 <ArrowLeftIcon />
            </div>
            <span className="text-sm font-bold tracking-widest hidden md:inline-block opacity-0 group-hover:opacity-100 transition-opacity -translate-x-2 group-hover:translate-x-0">
                DISCARD & RETURN
            </span>
          </button>
      )}

      <main className="pt-32 pb-40 px-6 max-w-2xl mx-auto relative">
        
        {/* Profile Avatar */}
        <div className="flex flex-col items-center mb-12">
            <div 
                className="w-32 h-32 rounded-full border-2 border-slate-900 shadow-[0_0_40px_rgba(245,158,11,0.15)] flex items-center justify-center text-5xl font-bold text-slate-100 mb-4 z-10 relative"
                style={{ backgroundColor: formData.profile_color }}
            >
                {formData.username.slice(0,1).toUpperCase()}
                
                {/* Decorative Ring */}
                <div className="absolute inset-[-6px] rounded-full border border-dashed border-amber-900/40 animate-[spin_10s_linear_infinite]"></div>
            </div>
            <div className="text-center">
                <h2 className="text-2xl font-serif text-slate-100">{formData.username}</h2>
                <span className="text-xs font-mono text-amber-700 uppercase tracking-widest">{formData.role}</span>
            </div>
        </div>

        {/* Validation Warning */}
        {!isProfileValid && (
            <div className="mb-8 p-4 bg-amber-950/20 border border-amber-500/30 rounded-xl flex items-start gap-3">
                <span className="text-amber-500 text-xl">⚠</span>
                <p className="text-amber-200/80 text-sm leading-relaxed">
                    Your profile is incomplete. The archives require a <span className="text-amber-500 font-bold">First Name</span>, <span className="text-amber-500 font-bold">Last Name</span>, and <span className="text-amber-500 font-bold">Email</span> to proceed.
                </p>
            </div>
        )}

        {globalError && (
             <div className="mb-8 p-4 bg-red-950/20 border border-red-500/30 rounded-xl text-red-300 text-sm text-center">
                 {globalError}
             </div>
        )}

        {/* Form Grid */}
        <div className="space-y-6">
            
            {/* Username & Email */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <ProfileField 
                    label="Username" 
                    value={formData.username} 
                    onChange={(val) => setFormData({...formData, username: val})} 
                    placeholder="Enter Username"
                />
                <ProfileField 
                    label="Email Address" 
                    value={formData.email} 
                    onChange={(val) => setFormData({...formData, email: val})} 
                    placeholder="Enter Email"
                    type="email"
                />
            </div>

            {/* Names */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <ProfileField 
                    label="First Name" 
                    value={formData.first_name} 
                    onChange={(val) => setFormData({...formData, first_name: val})} 
                    placeholder="Unknown"
                />
                <ProfileField 
                    label="Last Name" 
                    value={formData.last_name} 
                    onChange={(val) => setFormData({...formData, last_name: val})} 
                    placeholder="Unknown"
                />
            </div>

            {/* Password Section */}
            <div className="pt-4 border-t border-slate-800/50">
                {renderPasswordSection()}
            </div>

            {/* Log Out Button */}
            <div className="pt-8 flex justify-center border-t border-slate-800/50">
                <button
                    onClick={async () => {
                try {
                  await api.post("/api/auth/logout/");
                } finally {
                  window.location.href = "/login";
                }
              }}
                    className="group flex items-center space-x-2 px-6 py-2 rounded-lg border border-red-900/30 text-red-400/80 hover:text-red-300 hover:bg-red-950/30 hover:border-red-500/50 transition-all duration-300"
                >
                    <ArrowRightOnRectangleIcon />
                    <span className="text-xs font-bold uppercase tracking-widest">Log Out</span>
                </button>
            </div>

        </div>

      </main>

      {/* Save Button - Fixed Bottom Right */}
      <div className="fixed bottom-10 right-10 z-50">
          <button
            onClick={handleSave}
            disabled={!isValid || isSaving}
            className={`
                group relative px-8 py-4 rounded-full font-bold tracking-widest uppercase text-sm transition-all duration-300 shadow-xl flex items-center gap-3
                ${!isValid 
                    ? 'bg-slate-900 text-slate-600 border border-slate-800 cursor-not-allowed grayscale' 
                    : 'bg-amber-700 text-white border border-amber-500 hover:bg-amber-600 hover:shadow-[0_0_30px_rgba(245,158,11,0.4)] hover:-translate-y-1'
                }
            `}
          >
             {isSaving ? (
                 <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Saving...</span>
                 </>
             ) : (
                 <>
                    <span>Save Changes</span>
                    {!isValid && <span className="absolute -top-2 -right-2 w-3 h-3 bg-red-500 rounded-full animate-ping" />}
                 </>
             )}
          </button>
      </div>

    </div>
  );
}
