import React from 'react';

interface StickyBarProps {
  /** Page Title text or custom React element */
  title?: React.ReactNode;
  /** Page Subtitle or dynamic status message */
  subtitle?: string;
  /** Secondary small pill status (e.g. System Live indicator) */
  badgeLabel?: string;
  badgeColor?: 'emerald' | 'amber' | 'blue' | 'slate';
  /** Search Search Input element slot */
  searchSlot?: React.ReactNode;
  /** Filters dropdown selector slot */
  filtersSlot?: React.ReactNode;
  /** Actions buttons slot (e.g., Export Report, Create Asset) */
  actionsSlot?: React.ReactNode;
  /** Override default styles if necessary */
  className?: string;
  /** Uses smaller top/bottom padding for nested sticky menus */
  compact?: boolean;
}

export const StickyBar: React.FC<StickyBarProps> = ({
  title,
  subtitle,
  badgeLabel,
  badgeColor = 'slate',
  searchSlot,
  filtersSlot,
  actionsSlot,
  className = '',
  compact = false
}) => {
  const getBadgeClass = () => {
    switch (badgeColor) {
      case 'emerald':
        return 'text-emerald-500 bg-emerald-500/10 dark:text-emerald-400 dark:bg-emerald-500/10 border border-emerald-500/10';
      case 'amber':
        return 'text-amber-500 bg-amber-500/10 dark:text-amber-400 dark:bg-amber-500/10 border border-amber-500/10 animate-pulse';
      case 'blue':
        return 'text-blue-500 bg-blue-500/10 dark:text-blue-400 dark:bg-blue-500/10 border border-blue-500/10';
      default:
        return 'text-slate-500 bg-slate-500/10 dark:text-slate-400 dark:bg-slate-500/10 border border-slate-500/10';
    }
  };

  return (
    <div
      id="custom-sticky-taskbar"
      className={`sticky top-0 z-30 backdrop-blur-md bg-white/75 dark:bg-slate-950/75 border-b border-slate-200/80 dark:border-slate-800/80 -mx-6 md:-mx-10 px-6 md:px-10 transition-all duration-300 w-full ${
        compact ? 'py-3 mb-5' : 'py-4 md:py-5 mb-8 -mt-6 md:-mt-10'
      } ${className}`}
    >
      <div className="max-w-7xl mx-auto flex flex-col gap-4">
        {/* Main upper row: Title block + Quick actions */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Title cluster */}
          {title && (
            <div className="space-y-1 shrink-0">
              <div className="flex flex-wrap items-center gap-2.5">
                {typeof title === 'string' ? (
                  <h1 className="text-xl md:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white transition-colors duration-200 uppercase">
                    {title}
                  </h1>
                ) : (
                  title
                )}
                
                {badgeLabel && (
                  <span className={`text-[9px] font-bold tracking-wider uppercase px-2 py-0.5 rounded-md font-mono ${getBadgeClass()}`}>
                    {badgeLabel}
                  </span>
                )}
              </div>
              {subtitle && (
                <p className="text-slate-500 dark:text-slate-400 text-[11px] md:text-xs">
                  {subtitle}
                </p>
              )}
            </div>
          )}

          {/* Quick Actions slot aligned beautifully */}
          {actionsSlot && (
            <div className="flex items-center gap-2.5 flex-wrap lg:ml-auto">
              {actionsSlot}
            </div>
          )}
        </div>

        {/* Lower row: Search control and Filter selectors (only rendered if slots are active) */}
        {(searchSlot || filtersSlot) && (
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-t border-slate-100 dark:border-slate-900 pt-3 md:pt-4 mt-1 transition-colors">
            {/* Left aligned Filters options */}
            {filtersSlot && (
              <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
                {filtersSlot}
              </div>
            )}
            
            {/* Right aligned Search field */}
            {searchSlot && (
              <div className="relative w-full md:w-72 lg:w-80 ml-auto shrink-0">
                {searchSlot}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
