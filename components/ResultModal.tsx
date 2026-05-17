"use client";

import type { DrawOption } from "@/lib/db";

interface ResultModalProps {
  winner: DrawOption | null;
  onClose: () => void;
  onSpinAgain: () => void;
}

export default function ResultModal({
  winner,
  onClose,
  onSpinAgain,
}: ResultModalProps) {
  if (!winner) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl p-8 max-w-sm w-full mx-4 text-center animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="text-5xl mb-4">🎉</div>
        <div className="text-sm text-gray-400 mb-2 uppercase tracking-wide">The wheel has spoken!</div>
        <div className="text-3xl font-bold text-gray-800 mb-1">
          {winner.name}
        </div>
        <div className="text-sm text-gray-400 mb-6">
          Option #{winner.order}
        </div>
        <div className="flex gap-3 justify-center">
          <button
            onClick={onSpinAgain}
            className="px-6 py-2.5 bg-gradient-to-r from-purple-500 to-indigo-500 text-white font-medium rounded-full hover:from-purple-600 hover:to-indigo-600 transition-all transform hover:scale-105 shadow-lg"
          >
            Spin Again
          </button>
          <button
            onClick={onClose}
            className="px-6 py-2.5 bg-gray-100 text-gray-600 font-medium rounded-full hover:bg-gray-200 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}