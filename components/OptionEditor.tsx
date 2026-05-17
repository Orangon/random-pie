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
  const [savingStatus, setSavingStatus] = useState<"saved" | "saving" | "unsaved" | null>(null);
  const prevConfigIdRef = useRef<number | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const autoSave = useCallback(
    (opts: DrawOption[]) => {
      if (!activeConfigId) return;
      setSavingStatus("saving");
      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => {
        updateConfigOptions(activeConfigId, opts).then(() => {
          setSavingStatus("saved");
          setTimeout(() => setSavingStatus(null), 2000);
        });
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

  const handleMoveUp = (index: number) => {
    if (index === 0) return;
    const newOptions = [...options];
    [newOptions[index - 1], newOptions[index]] = [newOptions[index], newOptions[index - 1]];
    propagate(reindexOptions(newOptions));
  };

  const handleMoveDown = (index: number) => {
    if (index === options.length - 1) return;
    const newOptions = [...options];
    [newOptions[index], newOptions[index + 1]] = [newOptions[index + 1], newOptions[index]];
    propagate(reindexOptions(newOptions));
  };

  const handleClearAll = () => {
    if (options.length <= 2) return;
    if (!confirm("Remove all options? This will keep only the first 2 options.")) return;
    propagate([options[0], options[1]]);
  };

  return (
    <div className="w-full max-w-md mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-lg font-medium text-black" style={{ fontWeight: 500 }}>
          Options
        </h2>
        {savingStatus && (
          <div className={`text-xs flex items-center gap-1 ${
            savingStatus === "saved" ? "text-black" : "text-gray-400"
          }`}>
            {savingStatus === "saved" ? (
              <>
                <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                <span style={{ fontFamily: 'var(--font-mono)', letterSpacing: '0.54px' }}>SAVED</span>
              </>
            ) : (
              <>
                <div className="animate-spin rounded-full h-3 w-3 border border-gray-400 border-t-transparent"></div>
                Saving...
              </>
            )}
          </div>
        )}
      </div>

      {/* Option list */}
      <div className="space-y-2 max-h-80 overflow-y-auto pr-1 mb-4">
        {options.map((opt, i) => (
          <div
            key={opt.id}
            className="flex items-center gap-2 bg-white rounded-lg px-3 py-2 border border-gray-100 hover:border-gray-200 transition-colors"
            style={{ borderRadius: '8px' }}
          >
            <span 
              className="text-sm font-medium text-gray-600 w-6 text-right shrink-0"
              style={{ fontFamily: 'var(--font-mono)' }}
            >
              {i + 1}
            </span>
            {editingId === opt.id ? (
              <input
                type="text"
                value={editValue}
                onChange={(e) => setEditValue(e.target.value)}
                onBlur={handleSaveEdit}
                onKeyDown={handleKeyDown}
                className="flex-1 text-sm px-2 py-1 border border-gray-200 rounded focus:outline-none focus:ring-0"
                style={{ fontFamily: 'var(--font-body)', borderRadius: '6px' }}
                autoFocus
              />
            ) : (
              <span
                className="flex-1 text-sm text-black cursor-pointer hover:opacity-70 transition-opacity"
                onClick={() => handleStartEdit(opt)}
                style={{ fontWeight: 400 }}
              >
                {opt.name}
              </span>
            )}
            <div className="flex items-center gap-1 shrink-0">
              <button
                onClick={() => handleMoveUp(i)}
                disabled={i === 0}
                className="p-1 text-gray-300 hover:text-black disabled:opacity-20 disabled:cursor-not-allowed transition-colors"
                title="Move up"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                </svg>
              </button>
              <button
                onClick={() => handleMoveDown(i)}
                disabled={i === options.length - 1}
                className="p-1 text-gray-300 hover:text-black disabled:opacity-20 disabled:cursor-not-allowed transition-colors"
                title="Move down"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              <button
                onClick={() => handleDelete(opt.id)}
                disabled={options.length <= 2}
                className="p-1 text-gray-200 hover:text-red-500 disabled:opacity-20 disabled:cursor-not-allowed transition-colors"
                title="Delete option"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add input - Secondary action */}
      <div className="flex gap-2 mb-2">
        <input
          type="text"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleAdd()}
          placeholder="Add new option..."
          className="flex-1 text-sm px-4 py-3 border border-gray-200 focus:outline-none focus:ring-0 focus:border-gray-300 transition-colors"
          style={{ 
            fontFamily: 'var(--font-body)', 
            borderRadius: '50px',
            fontSize: '14px'
          }}
        />
        <button
          onClick={handleAdd}
          disabled={!newName.trim()}
          className={`px-5 py-3 text-sm font-medium transition-all ${
            newName.trim() 
              ? 'bg-black text-white shadow-md' 
              : 'bg-gray-100 text-gray-400'
          }`}
          style={{ 
            borderRadius: '50px',
            fontSize: '14px',
            fontWeight: 500,
            opacity: newName.trim() ? 1 : 0.6,
            cursor: newName.trim() ? 'pointer' : 'not-allowed'
          }}
        >
          Add
        </button>
      </div>

      {/* Footer info */}
      <div className="flex items-center justify-between">
        <p className="text-xs text-gray-500" style={{ fontFamily: 'var(--font-mono)', letterSpacing: '0.54px' }}>
          {options.length}/30 OPTIONS • MIN 2
        </p>
        {options.length > 2 && (
          <button
            onClick={handleClearAll}
            className="text-xs text-gray-300 hover:text-red-500 transition-colors"
          >
            Clear all
          </button>
        )}
      </div>
    </div>
  );
}
