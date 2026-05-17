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
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-800 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading Random Pie...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex flex-col">
      <header className="py-6 text-center bg-white shadow-sm">
        <h1 className="text-3xl font-bold text-gray-800 mb-1">🎡 Random Pie</h1>
        <p className="text-sm text-gray-500">Spin the wheel to decide randomly</p>
      </header>

      <main className="flex-1 flex flex-col items-center justify-start gap-8 px-4 py-8 max-w-lg mx-auto w-full">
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

      <footer className="py-4 text-center text-xs text-gray-400">
        All data saved locally in your browser • No server required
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