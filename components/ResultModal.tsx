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
      className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm animate-fade-in"
      style={{ background: 'rgba(0, 0, 0, 0.4)' }}
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl p-8 max-w-sm w-full mx-4 text-center animate-scale-in"
        style={{ 
          borderRadius: '16px',
          boxShadow: '0 24px 48px rgba(0, 0, 0, 0.12)'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Celebration emoji */}
        <div className="text-5xl mb-4">🎉</div>

        {/* Label - Figma mono style */}
        <div 
          className="text-sm mb-2"
          style={{ 
            fontFamily: 'var(--font-mono)',
            letterSpacing: '0.54px',
            color: '#999',
            textTransform: 'uppercase'
          }}
        >
          The wheel has spoken!
        </div>

        {/* Winner name */}
        <div 
          className="text-3xl mb-1"
          style={{ 
            fontFamily: 'var(--font-inter)',
            fontWeight: 500,
            color: '#000000'
          }}
        >
          {winner.name}
        </div>

        {/* Option number */}
        <div 
          className="text-sm mb-6"
          style={{ 
            fontFamily: 'var(--font-mono)',
            letterSpacing: '0.54px',
            color: '#999'
          }}
        >
          Option #{winner.order}
        </div>

        {/* Action buttons */}
        <div className="flex gap-3 justify-center">
          <button
            onClick={onSpinAgain}
            className="btn-figma px-6 py-3 text-sm font-medium"
            style={{ 
              background: '#000000',
              color: '#ffffff',
              borderRadius: '50px'
            }}
          >
            Spin Again
          </button>
          <button
            onClick={onClose}
            className="btn-figma px-6 py-3 text-sm font-medium"
            style={{ 
              background: 'rgba(0, 0, 0, 0.08)',
              color: '#000000',
              borderRadius: '50px'
            }}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
