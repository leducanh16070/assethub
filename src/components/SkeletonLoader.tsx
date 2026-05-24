import React from 'react';

interface SkeletonProps {
  className?: string;
  variant?: 'circle' | 'rect' | 'text';
}

export const Skeleton: React.FC<SkeletonProps> = ({ className = '', variant = 'rect' }) => {
  const roundedClass = 
    variant === 'circle' ? 'rounded-full' : 
    variant === 'text' ? 'rounded-md h-3' : 'rounded-xl';

  return (
    <div 
      className={`animate-pulse bg-slate-100 dark:bg-slate-800/80 relative overflow-hidden ${roundedClass} ${className}`}
    >
      {/* Background glowing sweep */}
      <div className="absolute inset-0 -translate-x-full animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-slate-200/50 dark:via-slate-750/30 to-transparent" />
      
      {/* Shimmer CSS declaration injected inline to prevent custom build concerns */}
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes shimmer {
          100% {
            transform: translateX(100%);
          }
        }
      `}} />
    </div>
  );
};

export const DashboardSkeleton: React.FC = () => {
  return (
    <div className="space-y-6">
      {/* Key Metrics Widgets Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="p-5.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 space-y-4">
            <div className="flex justify-between items-center">
              <Skeleton variant="text" className="w-24 h-3.5" />
              <Skeleton variant="circle" className="h-7 w-7" />
            </div>
            <Skeleton variant="rect" className="h-8 w-36" />
            <div className="flex gap-2 pt-1.5 border-t border-slate-50 dark:border-slate-800/40">
              <Skeleton variant="text" className="w-10 h-3" />
              <Skeleton variant="text" className="w-28 h-3" />
            </div>
          </div>
        ))}
      </div>

      {/* Primary Analytics Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left main graph block */}
        <div className="lg:col-span-2 p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 space-y-5">
          <div className="flex justify-between items-center">
            <div className="space-y-2">
              <Skeleton variant="text" className="w-48 h-4.5" />
              <Skeleton variant="text" className="w-36 h-3" />
            </div>
            <Skeleton variant="rect" className="h-8 w-24 rounded-lg" />
          </div>
          <Skeleton variant="rect" className="h-[270px] w-full" />
        </div>

        {/* Right side donut gauges */}
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 space-y-6">
          <div className="space-y-2">
            <Skeleton variant="text" className="w-32 h-4.5" />
            <Skeleton variant="text" className="w-20 h-3" />
          </div>
          <div className="flex justify-center py-4">
            <Skeleton variant="circle" className="h-36 w-36 ring-8 ring-slate-50 dark:ring-slate-850/40" />
          </div>
          <div className="space-y-3 pt-2">
            <Skeleton variant="text" className="w-full h-3" />
            <Skeleton variant="text" className="w-5/6 h-3" />
            <Skeleton variant="text" className="w-4/5 h-3" />
          </div>
        </div>
      </div>

      {/* Catalog Table Block */}
      <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 space-y-5">
        <div className="flex justify-between items-center">
          <Skeleton variant="text" className="w-44 h-4.5" />
          <Skeleton variant="rect" className="h-8.5 w-36 rounded-lg" />
        </div>
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex gap-4 items-center py-2.5 border-b border-slate-50 dark:border-slate-800/30">
              <Skeleton variant="circle" className="h-10 w-10 flex-shrink-0" />
              <div className="flex-1 space-y-2">
                <Skeleton variant="text" className="w-1/4 h-3.5" />
                <Skeleton variant="text" className="w-1/6 h-2.5" />
              </div>
              <Skeleton variant="text" className="w-20 h-3" />
              <Skeleton variant="rect" className="h-6 w-16 rounded-full" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const TableSkeleton: React.FC<{ rows?: number }> = ({ rows = 5 }) => {
  return (
    <div className="w-full bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/60 dark:border-slate-800/60 p-6 space-y-4">
      {/* Header filter & add panel skeleton */}
      <div className="flex justify-between items-center pb-4 border-b border-slate-100 dark:border-slate-800">
        <Skeleton variant="rect" className="h-9 w-64 rounded-xl" />
        <Skeleton variant="rect" className="h-9 w-32 rounded-xl" />
      </div>

      {/* Repeating rows skeleton */}
      <div className="space-y-3">
        {Array.from({ length: rows }).map((_, idx) => (
          <div key={idx} className="flex items-center gap-4 py-3 border-b border-slate-50 dark:border-slate-850/45">
            <Skeleton variant="circle" className="w-9 h-9 flex-shrink-0" />
            <div className="flex-1 space-y-2">
              <Skeleton variant="text" className="w-1/3 h-3.5" />
              <Skeleton variant="text" className="w-1/5 h-2.5" />
            </div>
            <Skeleton variant="text" className="w-16 h-3" />
            <Skeleton variant="rect" className="w-20 h-6 rounded-full" />
          </div>
        ))}
      </div>
    </div>
  );
};
