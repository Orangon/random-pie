"use client";

import { useState, useEffect, useRef } from "react";
import {
  getAllConfigs,
  saveConfig,
  deleteConfig,
  renameConfig,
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
  const [showMenu, setShowMenu] = useState(false);
  const initialized = useRef(false);
  const menuRef = useRef<HTMLDivElement>(null);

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

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSaveAs = async () => {
    const name = prompt("Name for this configuration:");
    if (!name?.trim()) return;
    const newId = await saveConfig(name.trim(), currentOptions);
    await loadConfigs();
    onConfigChange(newId);
  };

  const handleRename = async () => {
    if (!activeConfigId) return;
    const currentConfig = configs.find((c) => c.id === activeConfigId);
    if (!currentConfig) return;

    const newName = prompt("Enter new name:", currentConfig.name);
    if (!newName?.trim() || newName === currentConfig.name) return;
    await renameConfig(activeConfigId, newName.trim());
    await loadConfigs();
    setShowMenu(false);
  };

  const handleDelete = async () => {
    if (!activeConfigId || configs.length <= 1) return;
    if (!confirm("Delete this configuration?")) return;
    await deleteConfig(activeConfigId);
    const remaining = await loadConfigs();
    if (remaining.length > 0) {
      onConfigChange(remaining[0].id);
    }
    setShowMenu(false);
  };

  return (
    <div className="flex items-center gap-2 w-full max-w-md mx-auto">
      <div className="flex-1 relative">
        <select
          value={activeConfigId ?? ""}
          onChange={(e) => onConfigChange(Number(e.target.value))}
          className="flex-1 text-sm px-3 py-2 border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-0 truncate w-full appearance-none pr-10 cursor-pointer"
          style={{ fontFamily: 'var(--font-body)', borderRadius: '8px' }}
        >
          {configs.length === 0 ? (
            <option value="" disabled>No configurations</option>
          ) : (
            configs.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.options.length} options)
              </option>
            ))
          )}
        </select>
        {/* Custom dropdown arrow */}
        <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
          <svg
            className="w-4 h-4 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 9l-7 7-7-7"
            />
          </svg>
        </div>
      </div>

      {/* Menu button - Figma circle style */}
      <div className="relative" ref={menuRef}>
        <button
          onClick={() => setShowMenu(!showMenu)}
          className="btn-figma btn-figma-glass-dark p-2"
          style={{ borderRadius: '50%' }}
          title="Configuration options"
        >
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z"
            />
          </svg>
        </button>

        {showMenu && (
          <div 
            className="absolute right-0 top-full mt-1 w-48 bg-white rounded-lg shadow-lg border border-gray-100 py-1 z-20"
            style={{ borderRadius: '8px' }}
          >
            <button
              onClick={handleSaveAs}
              className="w-full text-left px-4 py-2 text-sm text-black hover:bg-gray-50 flex items-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4"
                />
              </svg>
              Save As New
            </button>

            <button
              onClick={handleRename}
              disabled={!activeConfigId}
              className="w-full text-left px-4 py-2 text-sm text-black hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                />
              </svg>
              Rename
            </button>

            <hr className="my-1 border-gray-100" />

            <button
              onClick={handleDelete}
              disabled={!activeConfigId || configs.length <= 1}
              className="w-full text-left px-4 py-2 text-sm text-red-500 hover:bg-red-50 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                />
              </svg>
              Delete
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
