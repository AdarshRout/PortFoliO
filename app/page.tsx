"use client";

import { useState } from 'react';
import dynamic from 'next/dynamic';
import { motion, AnimatePresence } from 'framer-motion';

// Lazy load the 3D scene to boost your initial mobile Performance Score (LCP)
const SpideyScene = dynamic(() => import('../components/SpideyScene'), {
  ssr: false,
  loading: () => <div className="absolute inset-0 bg-stone-950 animate-pulse" />
});

export default function Home() {
  const [activeTab, setActiveTab] = useState('home');

  return (
    <div className="w-full h-screen bg-stone-950 text-white flex flex-col md:flex-row relative overflow-hidden font-sans">
      
      {/* MATRIX JUNGLE GRAPHIC UNDERLAY */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.03] bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:24px_24px]" />

      {/* DASHBOARD HUB SIDEBAR */}
      <nav className="w-full md:w-80 p-6 md:p-8 border-b md:border-b-0 md:border-r border-emerald-500/10 backdrop-blur-xl z-20 flex flex-col justify-between bg-stone-950/60">
        <div>
          <div className="text-emerald-500 font-mono text-[10px] tracking-widest mb-1">SYSTEMS READY</div>
          <h1 className="text-xl font-black tracking-tight mb-8">ADARSH_OS</h1>
          
          <div className="flex flex-col gap-2.5">
            {['home', 'projects', 'about'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`w-full text-left px-4 py-3 rounded-xl border font-mono text-xs uppercase tracking-wider transition-all duration-300 ${
                  activeTab === tab 
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.05)]' 
                    : 'bg-stone-900/20 border-transparent text-stone-500 hover:text-stone-300'
                }`}
              >
                {tab === activeTab && <span className="text-emerald-500 mr-2">▪</span>}
                {tab}
              </button>
            ))}
          </div>
        </div>
        <div className="text-stone-700 font-mono text-[9px] mt-6 md:mt-0">LATENCY: 0.14ms // FREE_TIER</div>
      </nav>

      {/* RESPONSIVE DISPLAY CONSOLE */}
      <main className="flex-1 p-6 md:p-12 z-10 flex items-center justify-center relative">
        
        {/* SVG ANIMATED THWIP WEB LINE */}
        {activeTab === 'projects' && (
          <svg className="absolute inset-0 w-full h-full pointer-events-none z-10 opacity-40">
            <line x1="50%" y1="0%" x2="50%" y2="35%" stroke="#ffffff" strokeWidth="1.5" strokeDasharray="4,4" />
          </svg>
        )}

        {/* RE-RENDER INTERACTION CARDS */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-lg p-8 rounded-2xl bg-stone-900/60 border border-stone-800/80 backdrop-blur-xl shadow-2xl"
          >
            {activeTab === 'home' && (
              <div>
                <h2 className="text-3xl font-black mb-1">Adarsh Rout</h2>
                <p className="text-emerald-500 font-mono text-xs tracking-wider mb-4">ENGINEER & BRAND STRATEGIST</p>
                <p className="text-stone-400 text-sm leading-relaxed">
                  Building streamlined backend pipelines while engineering clean digital experiences. Welcome to my jungle workspace.
                </p>
              </div>
            )}

            {activeTab === 'projects' && (
              <div>
                <h2 className="text-xs font-mono text-emerald-500 mb-4 tracking-widest">// CORE_DEPLOYMENTS</h2>
                <div className="space-y-3">
                  <div className="p-4 bg-stone-950/40 rounded-xl border border-stone-800/60">
                    <h3 className="font-bold text-sm">Project Open Elective - IV AI (Xambot)</h3>
                    <p className="text-stone-500 text-xs mt-1">Specialized AI system assistant module trained on university materials. Provide multiple-choice options for higher accuracy.</p>
                  </div>
                  <div className="p-4 bg-stone-950/40 rounded-xl border border-stone-800/60">
                    <h3 className="font-bold text-sm">Dynamic Dashboard</h3>
                    <p className="text-stone-500 text-xs mt-1">Data metric processing interface using Microsoft Power BI.</p>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'about' && (
              <div>
                <h2 className="text-xl font-bold mb-3">System Stack</h2>
                <p className="text-stone-400 text-sm leading-relaxed">
                  Specialized in writing scalable backend logic layers, data analysis pipelines, and cross-platform architecture configurations.
                </p>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* RENDER THE OPTIMIZED 3D CANVAS */}
      <SpideyScene activeTab={activeTab} />
    </div>
  );
}