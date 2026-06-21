"use client";
import { useState, useRef, useCallback, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { motion, AnimatePresence } from 'framer-motion';

const SpideyScene = dynamic(() => import('../components/SpideyScene'), { 
  ssr: false,
  loading: () => <div className="absolute inset-0 bg-[#020604]" />
});

export default function Home() {
  const [activeTab, setActiveTab] = useState('home');
  const [genieOrigin, setGenieOrigin] = useState<{ x: number; y: number } | null>(null);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const cardAreaRef = useRef<HTMLDivElement | null>(null);

  // Calculate origin point relative to the card area wrapper for transform-origin
  const computeGenieOrigin = useCallback((tabName: string) => {
    const tabEl = tabRefs.current[tabName];
    const areaEl = cardAreaRef.current;
    if (!tabEl || !areaEl) return;

    const tabRect = tabEl.getBoundingClientRect();
    const areaRect = areaEl.getBoundingClientRect();

    // Origin is center of the tab, relative to the card area
    const originX = tabRect.left + tabRect.width / 2 - areaRect.left;
    const originY = areaRect.height; // bottom edge — the card emerges upward from the bottom

    setGenieOrigin({ x: originX, y: originY });
  }, []);

  const handleTabClick = useCallback((tab: string) => {
    computeGenieOrigin(tab);
    setActiveTab(tab);
  }, [computeGenieOrigin]);

  // Set initial origin from the "home" tab on mount
  useEffect(() => {
    const timer = setTimeout(() => computeGenieOrigin('home'), 100);
    return () => clearTimeout(timer);
  }, [computeGenieOrigin]);

  // Genie animation variants — the ENTIRE card (glass bg + content) unfurls from the tab
  const genieCardVariants = {
    initial: {
      opacity: 0,
      scaleX: 0.1,
      scaleY: 0.04,
      y: 120,
      filter: 'blur(16px)',
      borderRadius: '80px',
    },
    animate: {
      opacity: 1,
      scaleX: 1,
      scaleY: 1,
      y: 0,
      filter: 'blur(0px)',
      borderRadius: '16px',
      transition: {
        duration: 0.6,
        ease: [0.23, 1.02, 0.32, 1],
        opacity: { duration: 0.3, ease: 'easeOut' },
        scaleX: { duration: 0.55, ease: [0.34, 1.56, 0.64, 1] }, // elastic horizontal expand
        scaleY: { duration: 0.5, ease: [0.22, 1.2, 0.36, 1] },   // vertical unfurl with overshoot
        filter: { duration: 0.45, ease: 'easeOut' },
        y: { duration: 0.55, ease: [0.23, 1.02, 0.32, 1] },
        borderRadius: { duration: 0.4, ease: 'easeOut' },
      },
    },
    exit: {
      opacity: 0,
      scaleX: 0.15,
      scaleY: 0.06,
      y: 100,
      filter: 'blur(14px)',
      borderRadius: '60px',
      transition: {
        duration: 0.3,
        ease: [0.55, 0.06, 0.68, 0.19], // fast suck-back into the lamp
      },
    },
  };

  // Compute transform-origin: horizontally aligned with the clicked tab, vertically from the bottom
  const transformOriginStyle = genieOrigin
    ? `${genieOrigin.x}px ${genieOrigin.y}px`
    : '50% 100%';

  return (
    <div className="w-full h-screen relative flex items-center justify-center overflow-hidden bg-[#020604] text-stone-100 select-none">
      
      {/* BACKGROUND IMAGE WITH SOLID EMERALD-BLACK FALLBACK */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-85 z-0 select-none pointer-events-none"
        style={{ backgroundImage: "url('/images/cyber_jungle.png')" }}
      />
      
      {/* NEON MATRIX SCANNERS */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.12] z-10" style={{
        backgroundImage: 'radial-gradient(#10b981 0.8px, transparent 0.8px)',
        backgroundSize: '32px 32px'
      }} />

      {/* HUD MATRIX TELEMETRY */}
      <div className="absolute top-6 left-6 font-mono text-[11px] text-emerald-400/70 z-30 space-y-1 text-left drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
        <div>SYS_STATUS // NEON_JUNGLE_ONLINE</div>
        <div>CANOPY_DEPTH: 94%</div>
        <div>ADARSH_ROUTE_OS v1.1.0</div>
      </div>

      {/* GENIE SMOKE TRAIL — wispy emerald tendril between tab and card */}
      <AnimatePresence>
        {genieOrigin && (
          <motion.div
            key={`smoke-${activeTab}`}
            className="absolute z-25 pointer-events-none"
            style={{
              left: genieOrigin.x + (cardAreaRef.current?.getBoundingClientRect().left ?? 0),
              bottom: 72,
              width: 3,
              height: 0,
            }}
            initial={{ height: 0, opacity: 0.9 }}
            animate={{ height: 160, opacity: 0 }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
          >
            <div className="genie-smoke-trail" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* CARD AREA WRAPPER — stays in layout so we can measure position, card animates inside */}
      <div
        ref={cardAreaRef}
        className="mx-4 text-left z-30 md:ml-20 md:mr-auto relative w-full max-w-[576px]"
      >
        <AnimatePresence mode="wait">
          <motion.main
            key={activeTab}
            variants={genieCardVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            style={{ transformOrigin: transformOriginStyle }}
            className="hud-card w-full shadow-[0_20px_50px_rgba(0,0,0,0.7)] border border-white/[0.06]"
          >
            
            {activeTab === 'home' && (
              <div>
                <h2 className="text-4xl font-black tracking-tight mb-1 text-white">ADARSH ROUT</h2>
                <p className="text-emerald-400 font-mono text-xs tracking-widest mb-4">DEVELOPER // DATA ENGINEER // BRAND STRATEGIST</p>
                <p className="text-stone-300 text-sm leading-relaxed">
                  Innovative Computer Science student at KIIT University with backend engineering experience at Dell Technologies. Passionate about automated pipelines and high-impact business strategy.
                </p>
              </div>
            )}

            {activeTab === 'projects' && (
              <div className="space-y-4">
                <h2 className="text-xs font-mono text-emerald-400 tracking-widest uppercase">// REPO_CORES</h2>
                <div className="p-4 bg-stone-950/60 border border-stone-800/80 rounded-xl">
                  <h3 className="font-bold text-sm text-white">FINALYST</h3>
                  <p className="text-stone-400 text-xs mt-1">AI-powered financial report analysis engine using Scikit-learn, Pandas, and FastAPI backend models to forecast 3-5 year revenue trends.</p>
                </div>
                <div className="p-4 bg-stone-950/60 border border-stone-800/80 rounded-xl">
                  <h3 className="font-bold text-sm text-white">OPEN ELECTIVE - IV AI (Xambot)</h3>
                  <p className="text-stone-400 text-xs mt-1">Contextual validation chatbot trained on university course assets. Requires multiple-choice inputs for maximum output precision.</p>
                </div>
              </div>
            )}

            {activeTab === 'experience' && (
              <div>
                <h2 className="text-xs font-mono text-emerald-400 tracking-widest mb-4 uppercase">// ENTERPRISE_LOGS</h2>
                <div className="p-4 bg-stone-950/60 border border-stone-800/80 rounded-xl">
                  <div className="flex justify-between items-baseline mb-1">
                    <h3 className="font-bold text-base text-white">DELL TECHNOLOGIES</h3>
                    <span className="text-stone-500 font-mono text-[10px]">SUMMER 2025</span>
                  </div>
                  <div className="text-xs text-emerald-400 font-mono mb-3">Backend Engineering Intern // Marketing Experience Team</div>
                  <ul className="text-stone-400 text-xs space-y-2 list-disc list-inside leading-relaxed">
                    <li>Queried system internal tracking databases using SQL to isolate pipeline inefficiencies.</li>
                    <li>Developed backend text-automation services using Python, reducing processing loops runtime duration by 40%.</li>
                  </ul>
                </div>
              </div>
            )}

            {activeTab === 'skills' && (
              <div className="space-y-3 font-mono text-xs">
                <h2 className="text-emerald-400 tracking-widest uppercase mb-4 text-[11px]">// MATRICES</h2>
                <div className="p-3 bg-stone-950/50 border border-stone-800/80 rounded-lg"><span className="text-emerald-400">LANGUAGES:</span> Python, C++, Java</div>
                <div className="p-3 bg-stone-950/50 border border-stone-800/80 rounded-lg"><span className="text-emerald-400">DATA & ANALYTICS:</span> SQL, PowerBI, MS-Excel</div>
                <div className="p-3 bg-stone-950/50 border border-stone-800/80 rounded-lg"><span className="text-emerald-400">TOOLS:</span> Flask, FastAPI, LangChain, Git, JIRA, Agile</div>
              </div>
            )}

            {activeTab === 'contact' && (
              <div className="space-y-3 font-mono text-xs">
                <h2 className="text-emerald-400 tracking-widest uppercase mb-4 text-[11px]">// COMMUNICATIONS</h2>
                <a href="mailto:adarshrout321@gmail.com" className="flex justify-between p-4 bg-stone-950/60 border border-stone-800/80 rounded-xl text-stone-300 hover:border-emerald-500/40 transition-colors no-underline">
                  <span>SECURE_EMAIL</span>
                  <span className="text-emerald-400">adarshrout321@gmail.com</span>
                </a>
                <div className="flex gap-3">
                  <a href="#" className="flex-1 text-center p-3 bg-stone-950/60 border border-stone-800/80 rounded-xl text-stone-300 hover:border-emerald-500/40 transition-colors no-underline">LINKEDIN</a>
                  <a href="#" className="flex-1 text-center p-3 bg-stone-950/60 border border-stone-800/80 rounded-xl text-stone-300 hover:border-emerald-500/40 transition-colors no-underline">GITHUB</a>
                </div>
              </div>
            )}

          </motion.main>
        </AnimatePresence>
      </div>

      {/* LIQUID GLASS NAVIGATION DOCK */}
      <nav className="glass-dock flex items-center justify-center z-40 shadow-[0_25px_50px_rgba(0,0,0,0.8)] border border-white/[0.08]">
        {['home', 'projects', 'experience', 'skills', 'contact'].map((tab) => (
          <motion.button 
            key={tab}
            ref={(el) => { tabRefs.current[tab] = el; }}
            onClick={() => handleTabClick(tab)} 
            whileHover={{ scale: 1.15, y: -4 }} 
            transition={{ type: "spring", stiffness: 450, damping: 14 }} 
            className={`px-4 py-2 rounded-xl font-mono text-[11px] uppercase tracking-wider relative transition-all duration-200 border-0 outline-none cursor-pointer select-none ${
              activeTab === tab ? 'text-white font-bold' : 'text-stone-400 hover:text-stone-200'
            }`}
          >
            {activeTab === tab && (
              <motion.div 
                layoutId="activeDockBubble"
                className="absolute inset-0 bg-emerald-500/20 border border-emerald-500/30 rounded-xl -z-10"
                transition={{ type: "spring", stiffness: 380, damping: 25 }}
              />
            )}
            {/* Genie lamp glow under active tab */}
            {activeTab === tab && (
              <motion.div
                className="absolute -top-1 left-1/2 -translate-x-1/2 w-6 h-6 rounded-full bg-emerald-400/30 blur-md -z-10"
                layoutId="genieGlow"
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: [0, 1.8, 1], opacity: [0, 0.6, 0.3] }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
              />
            )}
            {tab}
          </motion.button>
        ))}
      </nav>

      {/* FLOATING 3D CANVAS PLANE */}
      <div className="absolute inset-0 w-full h-full pointer-events-none z-[15]">
        <SpideyScene activeTab={activeTab} />
      </div>

    </div>
  );
}