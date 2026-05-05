"use client";

import { useState, useRef, useCallback } from "react";
import { getColor } from "@/lib/utils";
import type { DrawOption } from "@/lib/db";

interface WheelProps {
  options: DrawOption[];
  onSpinEnd: (winner: DrawOption) => void;
  spinning: boolean;
  setSpinning: (v: boolean) => void;
}

export default function Wheel({
  options,
  onSpinEnd,
  spinning,
  setSpinning,
}: WheelProps) {
  const [rotation, setRotation] = useState(0);
  const wheelRef = useRef<HTMLDivElement>(null);
  const currentRotation = useRef(0);
  const pendingWinner = useRef<DrawOption | null>(null);

  const n = options.length;
  const segmentAngle = 360 / n;
  const size = 320;
  const center = size / 2;
  const radius = center - 10;

  const getSegmentPath = (index: number): string => {
    const startAngle = (index * segmentAngle - 90) * (Math.PI / 180);
    const endAngle = ((index + 1) * segmentAngle - 90) * (Math.PI / 180);
    const x1 = center + radius * Math.cos(startAngle);
    const y1 = center + radius * Math.sin(startAngle);
    const x2 = center + radius * Math.cos(endAngle);
    const y2 = center + radius * Math.sin(endAngle);
    const largeArc = segmentAngle > 180 ? 1 : 0;
    return `M ${center} ${center} L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2} Z`;
  };

  const getTextPosition = (index: number): { x: number; y: number } => {
    const midAngle =
      (index * segmentAngle + segmentAngle / 2 - 90) * (Math.PI / 180);
    const textRadius = radius * 0.75;
    return {
      x: center + textRadius * Math.cos(midAngle),
      y: center + textRadius * Math.sin(midAngle),
    };
  };

  const handleSpin = useCallback(() => {
    if (spinning || n < 2) return;
    setSpinning(true);

    const winnerIndex = Math.floor(Math.random() * n);
    pendingWinner.current = options[winnerIndex];
    const extraSpins = 5 + Math.floor(Math.random() * 3);

    // Segments are drawn starting from -90° (top/12-o'clock). The center of segment
    // `winnerIndex` is at `winnerIndex * segmentAngle + segmentAngle / 2` degrees from
    // the positive x-axis. To place that segment under the pointer (at the top), the wheel
    // must rotate by `360 - (winnerIndex * segmentAngle + segmentAngle / 2)` degrees.
    // We also offset from the current rotation so cumulative spins stay correct.
    const desiredAngle = 360 - (winnerIndex * segmentAngle + segmentAngle / 2);
    const currentMod = ((currentRotation.current % 360) + 360) % 360;
    let offset = desiredAngle - currentMod;
    if (offset < 0) offset += 360;
    const targetAngle = extraSpins * 360 + offset;

    const newRotation = currentRotation.current + targetAngle;
    currentRotation.current = newRotation;
    setRotation(newRotation);

    setTimeout(() => {
      setSpinning(false);
      onSpinEnd(pendingWinner.current!);
    }, 4200);
  }, [spinning, n, segmentAngle, options, onSpinEnd, setSpinning]);

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="relative">
        {/* Pointer */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1 z-10">
          <div
            className="w-0 h-0"
            style={{
              borderLeft: "12px solid transparent",
              borderRight: "12px solid transparent",
              borderTop: "24px solid #1F2937",
            }}
          />
        </div>

        {/* Wheel */}
        <div
          ref={wheelRef}
          className="rounded-full shadow-lg"
          style={{
            width: size,
            height: size,
            transform: `rotate(${rotation}deg)`,
            transition: spinning
              ? "transform 4s cubic-bezier(0.17, 0.67, 0.12, 0.99)"
              : "none",
          }}
        >
          <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
            {options.map((opt, i) => {
              const { x, y } = getTextPosition(i);
              return (
                <g key={opt.id}>
                  <path
                    d={getSegmentPath(i)}
                    fill={getColor(i)}
                    stroke="white"
                    strokeWidth="2"
                  />
                  <text
                    x={x}
                    y={y}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fill="rgba(0,0,0,0.6)"
                    fontSize="14"
                    fontWeight="600"
                    fontFamily="monospace"
                  >
                    {i + 1}
                  </text>
                </g>
              );
            })}
            {/* Center circle */}
            <circle cx={center} cy={center} r="18" fill="white" />
            <circle cx={center} cy={center} r="14" fill="#1F2937" />
          </svg>
        </div>
      </div>

      <button
        onClick={handleSpin}
        disabled={spinning}
        className="px-8 py-3 bg-gray-800 text-white font-semibold rounded-full hover:bg-gray-700 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed transition-all text-lg tracking-wide"
      >
        {spinning ? "Spinning..." : "Spin"}
      </button>
    </div>
  );
}
