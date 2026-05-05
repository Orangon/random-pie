"use client";

import { useState, useEffect, useRef } from "react";
import {
  getAllConfigs,
  saveConfig,
  deleteConfig,
  type DrawConfig,
  type DrawOption,
} from "@/lib/db";

interface ConfigManagerProps {
  activeConfigId: number | null;
  onConfigChange: (id: number) => void;
  currentOptions: DrawOption[];
}

export default function ConfigManager({
  activeConfigId,
  onConfigChange,
  currentOptions,
}: ConfigManagerProps) {
  const [configs, setConfigs] = useState<DrawConfig[]>([]);
  const initialized = useRef(false);

  const loadConfigs = async () => {
    const all = await getAllConfigs();
    setConfigs(all);
    return all;
  };

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;
    loadConfigs();
  }, []);

  const handleSaveAs = async () => {
    const name = prompt("Name for this configuration:");
    if (!name?.trim()) return;
    const newId = await saveConfig(name.trim(), currentOptions);
    await loadConfigs();
    onConfigChange(newId);
  };

  const handleDelete = async () => {
    if (!activeConfigId || configs.length <= 1) return;
    if (!confirm("Delete this configuration?")) return;
    await deleteConfig(activeConfigId);
    const remaining = await loadConfigs();
    if (remaining.length > 0) {
      onConfigChange(remaining[0].id);
    }
  };

  return (
    <div className="flex items-center gap-2 w-full max-w-md mx-auto">
      <select
        value={activeConfigId ?? ""}
        onChange={(e) => onConfigChange(Number(e.target.value))}
        className="flex-1 text-sm px-3 py-2 border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-300 truncate"
      >
        {configs.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
      </select>
      <button
        onClick={handleSaveAs}
        className="px-3 py-2 bg-green-500 text-white text-sm font-medium rounded-lg hover:bg-green-600 transition-colors shrink-0"
      >
        Save As
      </button>
      <button
        onClick={handleDelete}
        disabled={!activeConfigId || configs.length <= 1}
        className="px-3 py-2 bg-red-500 text-white text-sm font-medium rounded-lg hover:bg-red-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors shrink-0"
      >
        Delete
      </button>
    </div>
  );
}
