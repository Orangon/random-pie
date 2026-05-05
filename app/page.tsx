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
    })();
  }, []);

  const handleSpinEnd = (w: DrawOption) => {
    setWinner(w);
  };

  const handleConfigChange = (id: number) => {
    setActiveConfigId(id);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="py-6 text-center">
        <h1 className="text-2xl font-bold text-gray-800">Random Pie</h1>
        <p className="text-sm text-gray-400 mt-1">Spin the wheel to decide</p>
      </header>

      <main className="flex-1 flex flex-col items-center justify-start gap-8 px-4 pb-12 max-w-lg mx-auto w-full">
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
