import React from 'react';

interface ProgressRingProps {
  radius: number;
  stroke: number;
  progress: number; // 0 to 100
  color?: string;
  sizeClassName?: string;
}

export function ProgressRing({ radius, stroke, progress, color = 'stroke-purple-500', sizeClassName = 'w-16 h-16' }: ProgressRingProps) {
  const normalizedRadius = radius - stroke * 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const strokeDashoffset = circumference - (Math.min(100, Math.max(0, progress)) / 100) * circumference;

  return (
    <div className={`relative flex items-center justify-center ${sizeClassName}`}>
      <svg className="w-full h-full -rotate-90">
        {/* Track circle */}
        <circle
          className="stroke-slate-800"
          fill="transparent"
          strokeWidth={stroke}
          r={normalizedRadius}
          cx={radius}
          cy={radius}
        />
        {/* Progress circle */}
        <circle
          className={`transition-all duration-1000 ease-out ${color}`}
          fill="transparent"
          strokeWidth={stroke}
          strokeDasharray={circumference + ' ' + circumference}
          style={{ strokeDashoffset }}
          strokeLinecap="round"
          r={normalizedRadius}
          cx={radius}
          cy={radius}
        />
      </svg>
      <span className="absolute text-xs font-bold text-white">
        {Math.round(progress)}%
      </span>
    </div>
  );
}
export default ProgressRing;
