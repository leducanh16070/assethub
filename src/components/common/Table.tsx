import React from 'react';

interface TableProps extends React.TableHTMLAttributes<HTMLTableElement> {
  containerClassName?: string;
}

export const Table: React.FC<TableProps> = ({ children, className, containerClassName, ...props }) => {
  return (
    <div className={`overflow-x-auto rounded-lg border border-slate-200/80 dark:border-slate-800 shadow-sm ${containerClassName || ''}`}>
      <table className={`min-w-full divide-y divide-slate-200 dark:divide-slate-800 ${className || ''}`} {...props}>
        {children}
      </table>
    </div>
  );
};

interface TheadProps extends React.HTMLAttributes<HTMLTableSectionElement> {}

export const Thead: React.FC<TheadProps> = ({ children, ...props }) => {
  return (
    <thead className="bg-slate-50 dark:bg-slate-900/40" {...props}>
      {children}
    </thead>
  );
};

interface ThProps extends React.ThHTMLAttributes<HTMLTableCellElement> {}

export const Th: React.FC<ThProps> = ({ children, className, ...props }) => {
  return (
    <th 
      className={`px-4 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-widest ${className || ''}`} 
      {...props}
    >
      {children}
    </th>
  );
};

interface TdProps extends React.TdHTMLAttributes<HTMLTableCellElement> {
  financial?: boolean;
}

export const Td: React.FC<TdProps> = ({ children, className, financial = false, ...props }) => {
  return (
    <td 
      className={`px-4 py-3.5 text-sm text-slate-700 dark:text-slate-200 border-t border-slate-100 dark:border-slate-800/80 ${financial ? 'font-mono text-right font-medium tracking-tight' : ''} ${className || ''}`} 
      {...props}
    >
      {children}
    </td>
  );
};
