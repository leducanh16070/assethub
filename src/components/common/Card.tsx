import React from 'react';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  hover?: boolean;
}

export const Card: React.FC<CardProps> = ({ children, className, hover = false, ...props }) => {
  return (
    <div
      className={`
        bg-white dark:bg-slate-900/60
        rounded-lg 
        border border-slate-200/80 dark:border-slate-800
        shadow-sm hover:shadow-md 
        transition-all duration-200
        ${hover ? 'hover:border-slate-300 dark:hover:border-slate-700' : ''}
        ${className || ''}
      `}
      {...props}
    >
      {children}
    </div>
  );
};

interface CardHeaderProps extends React.HTMLAttributes<HTMLDivElement> {}

export const CardHeader: React.FC<CardHeaderProps> = ({ children, className, ...props }) => {
  return (
    <div 
      className={`px-5 py-4 border-b border-slate-200/80 dark:border-slate-800 ${className || ''}`} 
      {...props}
    >
      {children}
    </div>
  );
};

interface CardBodyProps extends React.HTMLAttributes<HTMLDivElement> {}

export const CardBody: React.FC<CardBodyProps> = ({ children, className, ...props }) => {
  return (
    <div 
      className={`px-5 py-4 ${className || ''}`} 
      {...props}
    >
      {children}
    </div>
  );
};

interface CardFooterProps extends React.HTMLAttributes<HTMLDivElement> {}

export const CardFooter: React.FC<CardFooterProps> = ({ children, className, ...props }) => {
  return (
    <div 
      className={`px-5 py-3 bg-slate-50 dark:bg-slate-950/30 rounded-b-lg border-t border-slate-200/80 dark:border-slate-800 ${className || ''}`} 
      {...props}
    >
      {children}
    </div>
  );
};
