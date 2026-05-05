"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { updateConfigOptions, type DrawOption } from "@/lib/db";

interface OptionEditorProps {
  activeConfigId: number | null;
  initialOptions: DrawOption[];
  onOptionsChange: (options: DrawOption[]) => void;
}

function reindexOptions(opts: DrawOption[]): DrawOption[] {
  return opts.map((opt, i) => ({ ...opt, order: i + 1 }));
}

export default function OptionEditor({
  activeConfigId,
  initialOptions,
  onOptionsChange,
}: OptionEditorProps) {
  const [options, setOptions] = useState<DrawOption[]>(initialOptions);
  const [newName, setNewName] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editValue, setEditValue] = useState("");
  const prevConfigIdRef = useRef<number | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const autoSave = useCallback(
    (opts: DrawOption[]) => {
      if (!activeConfigId) return;
      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => {
        updateConfigOptions(activeConfigId, opts);
      }, 500);
    },
    [activeConfigId]
  );

  useEffect(() => {
    if (prevConfigIdRef.current === activeConfigId) return;
    prevConfigIdRef.current = activeConfigId;
    setOptions(initialOptions);
    onOptionsChange(initialOptions);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeConfigId]);

  useEffect(() => {
    if (prevConfigIdRef.current !== activeConfigId) return;
    autoSave(options);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [options]);

  const propagate = (opts: DrawOption[]) => {
    setOptions(opts);
    onOptionsChange(opts);
  };

  const handleAdd = () => {
    const trimmed = newName.trim();
    if (!trimmed || options.length >= 30) return;
    const newOpt: DrawOption = {
      id: Date.now(),
      name: trimmed,
      order: options.length + 1,
    };
    propagate([...options, newOpt]);
    setNewName("");
  };

  const handleDelete = (id: number) => {
    if (options.length <= 2) return;
    const remaining = options.filter((opt) => opt.id !== id);
    propagate(reindexOptions(remaining));
  };

  const handleStartEdit = (opt: DrawOption) => {
    setEditingId(opt.id);
    setEditValue(opt.name);
  };

  const handleSaveEdit = () => {
    if (editingId === null) return;
    const trimmed = editValue.trim();
    if (!trimmed) return;
    propagate(options.map((opt) => (opt.id === editingId ? { ...opt, name: trimmed } : opt)));
    setEditingId(null);
    setEditValue("");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleSaveEdit();
    if (e.key === "Escape") {
      setEditingId(null);
      setEditValue("");
    }
  };

  return (
    <div className="w-full max-w-md mx-auto">
      <h2 className="text-lg font-semibold mb-3 text-gray-800">Options</h2>

      <div className="space-y-2 max-h-80 overflow-y-auto pr-1 mb-4">
        {options.map((opt, i) => (
          <div
            key={opt.id}
            className="flex items-center gap-2 bg-white rounded-lg px-3 py-2 shadow-sm border border-gray-100"
          >
            <span className="text-sm font-mono text-gray-400 w-6 text-right shrink-0">
              {i + 1}
            </span>
            {editingId === opt.id ? (
              <input
                type="text"
                value={editValue}
                onChange={(e) => setEditValue(e.target.value)}
                onBlur={handleSaveEdit}
                onKeyDown={handleKeyDown}
                className="flex-1 text-sm px-2 py-1 border border-blue-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-200"
                autoFocus
              />
            ) : (
              <span
                className="flex-1 text-sm text-gray-700 cursor-pointer hover:text-blue-600"
                onClick={() => handleStartEdit(opt)}
              >
                {opt.name}
              </span>
            )}
            <button
              onClick={() => handleDelete(opt.id)}
              disabled={options.length <= 2}
              className="text-gray-300 hover:text-red-500 disabled:opacity-30 disabled:cursor-not-allowed text-lg leading-none px-1"
              title="Delete option"
            >
              &times;
            </button>
          </div>
        ))}
      </div>

      {options.length < 30 && (
        <div className="flex gap-2">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAdd()}
            placeholder="Add new option..."
            className="flex-1 text-sm px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-300"
          />
          <button
            onClick={handleAdd}
            disabled={!newName.trim()}
            className="px-4 py-2 bg-blue-500 text-white text-sm font-medium rounded-lg hover:bg-blue-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            Add
          </button>
        </div>
      )}

      <p className="text-xs text-gray-400 mt-2 text-center">
        {options.length}/30 options &middot; min 2
      </p>
    </div>
  );
}
