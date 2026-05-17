"use client";

import { useState, useEffect, useRef } from "react";
import Wheel from "@/components/Wheel";
import OptionEditor from "@/components/OptionEditor";
import ResultModal from "@/components/ResultModal";
import ConfigManager from "@/components/ConfigManager";
import { migrateIfNeeded, getAllConfigs, type DrawOption } from "@/lib/db";

export default function Home() {
  const [options, setOptions] = useState<DrawOption[]>([]);
  const [activeConfigId, setActiveConfigId] = useState<number | null>(null);
  const [spinning, setSpinning] = useState(false);
  const [winner, setWinner] = useState<DrawOption | null>(null);
  const [loading, setLoading] = useState(true);
  const initialized = useRef(false);

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;
    (async () => {
      await migrateIfNeeded();
      const configs = await getAllConfigs();
      if (configs.length > 0) {
        setActiveConfigId(configs[0].id);
        setOptions(configs[0].options);
      }
      setLoading(false);
    })();
  }, []);

  const handleSpinEnd = (w: DrawOption) => {
    setWinner(w);
  };

  const handleConfigChange = (id: number) => {
    setActiveConfigId(id);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-2 border-black border-t-transparent mx-auto mb-4"></div>
          <p className="text-sm font-medium text-black">Loading Random Pie...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Header - Figma style */}
      <header className="py-6 text-center border-b border-gray-100 relative z-10">
        <h1 className="text-5xl font-normal tracking-tight mb-1" style={{ fontFamily: 'var(--font-inter)', fontWeight: 400 }}>
          🎡 Random Pie
        </h1>
        <p className="text-sm text-gray-400" style={{ letterSpacing: '-0.14px' }}>
          Spin the wheel to decide randomly
        </p>
      </header>

      {/* Main content */}
      <main className="flex-1 flex flex-col items-center justify-start gap-8 px-4 py-8 max-w-lg mx-auto w-full relative z-10">
        <ConfigManager
          activeConfigId={activeConfigId}
          onConfigChange={handleConfigChange}
          currentOptions={options}
        />
        <Wheel
          options={options}
          onSpinEnd={handleSpinEnd}
          spinning={spinning}
          setSpinning={setSpinning}
        />
        <OptionEditor
          activeConfigId={activeConfigId}
          initialOptions={options}
          onOptionsChange={setOptions}
        />
      </main>

      {/* Footer - Figma style */}
      <footer className="py-4 text-center">
        <p className="text-xs text-gray-300" style={{ fontFamily: 'var(--font-mono)', letterSpacing: '0.54px' }}>
          ALL DATA SAVED LOCALLY • NO SERVER REQUIRED
        </p>
      </footer>

      <ResultModal
        winner={winner}
        onClose={() => setWinner(null)}
        onSpinAgain={() => {
          setWinner(null);
        }}
      />
    </div>
  );
}
