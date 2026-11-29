import React, { useState } from "react";
import { Link } from "react-router-dom";
import SearchBar from "../components/SearchBar";

export default function Home() {
  // State to manage the hover "attack" effect
  const [isHovering, setIsHovering] = useState(false);

  return (
    <div className="relative h-screen w-full overflow-hidden bg-slate-950 text-slate-200">
      
      {/* 1. BACKGROUND IMAGE LAYER */}
      <div
        className={`absolute inset-0 z-0 bg-cover bg-center transition-all duration-1000 ease-out will-change-transform ${
          isHovering ? "scale-110 blur-sm" : "scale-100 blur-0"
        }`}
        style={{
          backgroundImage: "url('/images/background/The_Fall_of_Phaeton.jpg')",
        }}
      >
        {/* Dark overlay to ensure text readability */}
        <div className="absolute inset-0 bg-slate-950/60" />
      </div>

      {/* 2. TOP LEFT: SIGN UP BUTTON */}
      <div className="absolute left-6 top-6 z-20">
        <Link
          to="/signup"
          className="group relative inline-flex items-center overflow-hidden rounded-full border border-amber-500/30 bg-slate-900/80 px-6 py-2 text-sm font-bold tracking-wider text-amber-500 backdrop-blur-md transition-all hover:border-amber-400 hover:text-amber-300 hover:shadow-[0_0_15px_rgba(245,158,11,0.3)]"
        >
          <span className="relative z-10">SIGN UP</span>
        </Link>
      </div>

      {/* 3. TOP RIGHT: SEARCH BAR */}
      <div className="absolute right-6 top-6 z-20 w-64">
        <div className="relative group">
          <div className="hidden sm:block w-64"> 
            <SearchBar />
          </div>
        </div>
      </div>

      {/* 4. CENTER CONTENT */}
      <div className="relative z-10 flex h-full flex-col items-center justify-center">
        
        {/* The "Rectangular Blur" container */}
        {/* We use a mask-image to fade the blur out towards the edges */}
        <div className="flex flex-col items-center p-12 backdrop-blur-sm [mask-image:radial-gradient(ellipse_at_center,black_40%,transparent_75%)]">
          
          {/* TITLE */}
          <h1
            className={`font-serif tracking-widest text-slate-100 transition-transform duration-700 ease-in-out ${
              isHovering ? "scale-110" : "scale-95"
            }`}
            style={{ fontSize: "clamp(4rem, 15vw, 12rem)" }} // Responsive giant text
          >
            MYTHOS
          </h1>

          {/* BRASS LINE */}
          {/* Width changes from w-1/4 to w-full based on hover */}
          <div
            className={`h-1 bg-gradient-to-r from-transparent via-amber-500 to-transparent shadow-[0_0_10px_rgba(245,158,11,0.8)] transition-all duration-700 ease-in-out ${
              isHovering ? "w-full opacity-100" : "w-1/3 opacity-60"
            }`}
          />
        </div>

        {/* STADIUM BUTTON */}
        <div className="mt-8">
          <Link
            to="/mythologies"
            onMouseEnter={() => setIsHovering(true)}
            onMouseLeave={() => setIsHovering(false)}
            className="group relative inline-flex items-center justify-center overflow-hidden rounded-[2rem] border border-amber-600/50 bg-slate-900/90 px-12 py-4 shadow-2xl transition-all duration-500 hover:border-amber-400 hover:bg-slate-800 hover:shadow-[0_0_30px_rgba(30,58,138,0.5)]"
          >
            {/* Button Text */}
            <span className="relative z-10 text-lg font-bold uppercase tracking-widest text-blue-100 transition-colors group-hover:text-white">
              Start Browsing
            </span>
            
            {/* Inner Glow Effect */}
            <div className="absolute inset-0 -z-10 bg-gradient-to-r from-blue-900/0 via-blue-600/20 to-blue-900/0 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
          </Link>
        </div>

      </div>
    </div>
  );
}
