import React, { useEffect, useState } from 'react';
import { useInView } from 'react-intersection-observer';

interface StatCardProps {
  label: string;
  value: number;
  change?: string;
  prefix?: string;
  suffix?: string;
  decimals?: number;
}

export const StatCard: React.FC<StatCardProps> = ({ 
  label, 
  value, 
  change, 
  prefix = '', 
  suffix = '',
  decimals = 0
}) => {
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.1 });
  const [displayValue, setDisplayValue] = useState(0);
  
  useEffect(() => {
    if (inView) {
      let start = 0;
      const end = value;
      const duration = 800;
      const increment = end / (duration / 16);
      const timer = setInterval(() => {
        start += increment;
        if (start >= end) {
          setDisplayValue(end);
          clearInterval(timer);
        } else {
          setDisplayValue(start);
        }
      }, 16);
      return () => clearInterval(timer);
    }
  }, [inView, value]);
  
  const formattedCount = displayValue.toFixed(decimals).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  
  return (
    <div ref={ref} className="text-center p-4 rounded-xl bg-gradient-to-br from-slate-50 to-white dark:from-slate-900/40 dark:to-slate-900 border border-slate-200/60 dark:border-slate-800">
      <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-widest font-semibold">{label}</p>
      <p className="text-2xl font-black font-mono mt-1 text-slate-900 dark:text-white">
        {prefix}{formattedCount}{suffix}
      </p>
      {change && (
        <p className={`text-xs mt-1.5 flex items-center justify-center gap-0.5 font-bold ${change.startsWith('+') ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
          {change}
        </p>
      )}
    </div>
  );
};

export default StatCard;
