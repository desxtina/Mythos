import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { Eye, EyeOff } from "lucide-react";

export default function Login() {
  const nav = useNavigate();
  const { login } = useAuth();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await login(username.trim(), password);
      
      nav("/"); 
    } catch (err) {
      setError(err.message || "Login failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 font-sans selection:bg-amber-500/30">
      {/* --- HEADER (No Profile/Search) --- */}
      <header className="sticky top-0 z-50 border-b border-amber-900/30 bg-slate-950/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
          <div className="flex items-center gap-6">
            <Link to="/" className="text-2xl font-serif font-bold tracking-widest text-amber-500">
              MYTHOS
            </Link>
            <nav className="hidden text-sm font-medium text-amber-700 md:block">
              <span className="text-amber-900/50">Home</span>
              <span className="mx-2">›</span>
              <span className="text-amber-100">Login</span>
            </nav>
          </div>
        </div>
      </header>

      {/* --- MAIN STADIUM CONTENT --- */}
      <main className="flex flex-1 flex-col items-center justify-center p-4 pt-12">
        
        <div className="w-full max-w-md relative">
          
          {/* The Stadium Container */}
          <div className="w-full rounded-[3rem] border border-amber-900/40 bg-slate-900 shadow-2xl shadow-black/50 overflow-hidden">
            
            {/* Top Line Tabs */}
            <div className="flex w-full">
              {/* Active Side (Login) */}
              <div className="flex-1 flex flex-col items-center cursor-default">
                <div className="h-1.5 w-full bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.5)]"></div>
                <div className="py-4 text-center text-lg font-bold text-amber-100 tracking-wide">
                  LOGIN
                </div>
              </div>

              {/* Inactive Side (Signup Link) */}
              <Link 
                to="/signup"
                className="flex-1 flex flex-col items-center group transition-colors hover:bg-slate-800/50"
              >
                <div className="h-0.5 w-full bg-amber-900/30 group-hover:bg-amber-700/50 transition-all"></div>
                <div className="py-4 text-center text-lg font-medium text-slate-500 group-hover:text-amber-200/70 transition-colors">
                  SIGN UP
                </div>
              </Link>
            </div>

            {/* Form Container */}
            <div className="px-8 pb-10 pt-4">
              <div className="mb-6 text-center text-sm text-slate-400">
                Welcome back, traveler.
              </div>

              <form onSubmit={onSubmit} className="space-y-5">
                {/* Username */}
                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase tracking-wider text-amber-700 ml-2">
                    Username
                  </label>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full rounded-2xl border border-amber-900/30 bg-slate-950 px-4 py-3 text-slate-100 placeholder-slate-600 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500 transition-all"
                    placeholder="Enter your username"
                    required
                  />
                </div>

                {/* Password */}
                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase tracking-wider text-amber-700 ml-2">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full rounded-2xl border border-amber-900/30 bg-slate-950 px-4 py-3 pr-12 text-slate-100 placeholder-slate-600 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500 transition-all"
                      placeholder="Enter your password"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-amber-400 transition-colors"
                    >
                      {showPassword ? (
                        <EyeOff className="h-5 w-5" />
                      ) : (
                        <Eye className="h-5 w-5" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Error Message */}
                {error && (
                  <div className="rounded-xl border border-red-900/50 bg-red-950/20 p-3 text-center text-sm text-red-200">
                    {error}
                  </div>
                )}

                {/* Submit Button */}
                <button
                  disabled={busy}
                  className="w-full rounded-2xl bg-gradient-to-r from-amber-700 to-amber-600 py-3.5 text-sm font-bold text-slate-950 shadow-lg shadow-amber-900/20 hover:from-amber-600 hover:to-amber-500 hover:shadow-amber-500/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all mt-4"
                >
                  {busy ? "ENTERING..." : "ENTER MYTHOS"}
                </button>
              </form>

              {/* Footer Link */}
              <div className="mt-8 text-center text-xs text-slate-500">
                Don't have an account?{" "}
                <Link to="/signup" className="text-amber-600 hover:text-amber-400 underline decoration-amber-800/50 hover:decoration-amber-400 transition-all">
                  Sign up here
                </Link>
              </div>
            </div>

          </div>
        </div>
      </main>
    </div>
  );
}
