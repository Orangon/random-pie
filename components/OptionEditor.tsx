"use client";

import { useState, useEffect, useRef } from "react";
import {
  getAllOptions,
  addOption,
  updateOption,
  deleteOption,
  seedDefaults,
  type DrawOption,
} from "@/lib/db";

interface OptionEditorProps {
  onOptionsChange: (options: DrawOption[]) => void;
}

export default function OptionEditor({ onOptionsChange }: OptionEditorProps) {
  const [options, setOptions] = useState<DrawOption[]>([]);
  const [newName, setNewName] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editValue, setEditValue] = useState("");
  const initialized = useRef(false);

  const loadOptions = async () => {
    await seedDefaults();
    const opts = await getAllOptions();
    setOptions(opts);
    onOptionsChange(opts);
  };

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;
    loadOptions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAdd = async () => {
    const trimmed = newName.trim();
    if (!trimmed || options.length >= 30) return;
    await addOption(trimmed);
    setNewName("");
    await loadOptions();
  };

  const handleDelete = async (id: number) => {
    if (options.length <= 2) return;
    await deleteOption(id);
    await loadOptions();
  };

  const handleStartEdit = (opt: DrawOption) => {
    setEditingId(opt.id);
    setEditValue(opt.name);
  };

  const handleSaveEdit = async () => {
    if (editingId === null) return;
    const trimmed = editValue.trim();
    if (!trimmed) return;
    await updateOption(editingId, { name: trimmed });
    setEditingId(null);
    setEditValue("");
    await loadOptions();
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
