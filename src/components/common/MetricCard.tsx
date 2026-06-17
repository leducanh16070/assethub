import React, { useState } from 'react';
import { ArrowUp, ArrowDown, Minus, Info } from 'lucide-react';

interface MetricCardProps {
  title: string;
  value: number;
  change: string;
  changeType?: 'increase' | 'decrease' | 'neutral';
  changeLabel?: string;
  icon?: React.ComponentType<{ size?: number; className?: string }>;
  tooltip?: string;
  prefix?: string;
  suffix?: string;
  isMonetary?: boolean;
}

export const MetricCard: React.FC<MetricCardProps> = ({ 
  title, 
  value, 
  change, 
  changeType = 'increase', 
  changeLabel, 
  icon: Icon,
  tooltip,
  prefix = '$',
  suffix = '',
  isMonetary = true 
}) => {
  const [showTooltip, setShowTooltip] = useState(false);
  
  const changeColor = {
    increase: 'text-emerald-605 dark:text-emerald-400',
    decrease: 'text-rose-605 dark:text-rose-400',
    neutral: 'text-slate-500 dark:text-slate-400',
  }[changeType];
  
  const ChangeIcon = {
    increase: ArrowUp,
    decrease: ArrowDown,
    neutral: Minus,
  }[changeType];
  
  const formattedValue = isMonetary 
    ? `${prefix}${value.toLocaleString('en-US')}${suffix}`
    : `${value.toLocaleString('en-US')}${suffix}`;
  
  return (
    <div className="group relative bg-white dark:bg-slate-900/60 rounded-xl p-5 border border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow-md transition-all duration-200">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-widest leading-none">
              {title}
            </span>
            {tooltip && (
              <div 
                className="relative inline-flex items-center"
                onMouseEnter={() => setShowTooltip(true)}
                onMouseLeave={() => setShowTooltip(false)}
              >
                <Info size={12} className="text-slate-400 cursor-help" />
                {showTooltip && (
                  <div className="absolute z-50 bottom-full left-1/2 -translate-x-1/2 mb-2 px-2.5 py-1.5 bg-slate-950 text-white text-[11px] rounded shadow-lg whitespace-nowrap font-normal font-sans border border-slate-800">
                    {tooltip}
                  </div>
                )}
              </div>
            )}
          </div>
          
          <div className="mt-2 flex items-baseline gap-2 flex-wrap">
            <span className="text-2xl font-black font-mono tracking-tight text-slate-900 dark:text-white">
              {formattedValue}
            </span>
            <span className={`flex items-center gap-0.5 text-xs font-bold leading-none ${changeColor}`}>
              <ChangeIcon size={12} />
              {change}
            </span>
          </div>
          
          {changeLabel && (
            <p className="mt-1.5 text-xs text-slate-400 dark:text-slate-500 font-medium">
              {changeLabel}
            </p>
          )}
        </div>
        
        {Icon && (
          <div className="p-2.5 rounded-lg bg-slate-100 dark:bg-slate-900/60 border border-slate-200/50 dark:border-slate-800">
            <Icon size={18} className="text-[#0097A7] dark:text-teal-400" />
          </div>
        )}
      </div>
      
      {/* Glow highlight line on hover */}
      <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-gradient-to-r from-teal-500/0 via-[#0097A7] to-teal-500/0 opacity-0 group-hover:opacity-100 transition-all duration-300 rounded-b-xl animate-pulse" />
    </div>
  );
};

export default MetricCard;
