import React from 'react';

interface ProgressBarProps {
  value: number; // 0 to 100
  label: string;
}

const ProgressBar: React.FC<ProgressBarProps> = ({ value, label }) => {
  // Determine color based on value
  let colorClass = "bg-red-600";
  if (value > 40) colorClass = "bg-yellow-500";
  if (value > 70) colorClass = "bg-emerald-600";

  return (
    <div className="w-full mb-4">
      <div className="flex justify-between mb-1">
        <span className="text-sm font-medium text-stone-700">{label}</span>
        <span className="text-sm font-medium text-stone-700">{Math.round(value)}%</span>
      </div>
      <div className="w-full bg-stone-300 rounded-full h-2.5">
        <div 
          className={`h-2.5 rounded-full transition-all duration-700 ease-out ${colorClass}`} 
          style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
        ></div>
      </div>
    </div>
  );
};

export default ProgressBar;