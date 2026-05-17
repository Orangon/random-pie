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
    const textRadius = radius * 0.65;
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
        {/* Pointer triangle */}
        <div
          className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1 z-10"
          style={{
            width: 0,
            height: 0,
            borderLeft: "16px solid transparent",
            borderRight: "16px solid transparent",
            borderTop: "24px solid black",
          }}
        />

        {/* Wheel container */}
        <div
          className="rounded-full"
          style={{
            width: size,
            height: size,
            boxShadow: "0 4px 24px rgba(0, 0, 0, 0.08)",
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
                    fontWeight="500"
                    fontFamily="var(--font-mono)"
                  >
                    {i + 1}
                  </text>
                </g>
              );
            })}
            {/* Center circle - Figma style */}
            <circle cx={center} cy={center} r="18" fill="white" />
            <circle cx={center} cy={center} r="14" fill="#000000" />
          </svg>
        </div>
      </div>

      {/* Spin button - Primary action, most prominent */}
      <button
        onClick={handleSpin}
        disabled={spinning}
        className="btn-figma px-10 py-4 font-medium"
        style={{
          boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)",
          transform: spinning ? "none" : "translateY(0)",
          transition: "transform 0.2s ease, box-shadow 0.2s ease",
        }}
        onMouseEnter={(e) => {
          if (!spinning) {
            e.currentTarget.style.transform = "translateY(-2px)";
            e.currentTarget.style.boxShadow = "0 6px 16px rgba(0, 0, 0, 0.2)";
          }
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = "translateY(0)";
          e.currentTarget.style.boxShadow = "0 4px 12px rgba(0, 0, 0, 0.15)";
        }}
      >
        {spinning ? "Spinning..." : "Spin"}
      </button>
    </div>
  );
}
