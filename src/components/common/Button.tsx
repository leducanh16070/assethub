import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
}

export const Button: React.FC<ButtonProps> = ({ 
  children, 
  variant = 'primary', 
  size = 'md', 
  className, 
  ...props 
}) => {
  const variants = {
    primary: 'bg-[#0097A7] hover:bg-[#00838F] text-white shadow-sm hover:shadow active:scale-[0.98]',
    secondary: 'bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700/60 transition-colors',
    outline: 'border-2 border-[#0097A7] text-[#0097A7] dark:text-teal-400 hover:bg-teal-50 dark:hover:bg-teal-950/20 transition-all font-semibold',
    ghost: 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-colors',
    danger: 'bg-red-600 hover:bg-red-700 text-white shadow-sm hover:shadow active:scale-[0.98]',
  };
  
  const sizes = {
    sm: 'px-3 py-1.5 text-xs font-semibold',
    md: 'px-4 py-2 text-sm font-medium',
    lg: 'px-5 py-2.5 text-base font-semibold',
  };
  
  return (
    <button
      className={`
        ${variants[variant]}
        ${sizes[size]}
        rounded-md transition-all duration-200 cursor-pointer
        focus:outline-none focus:ring-2 focus:ring-[#0097A7] focus:ring-offset-2 dark:focus:ring-offset-slate-900
        disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center justify-center gap-1.5
        ${className || ''}
      `}
      {...props}
    >
      {children}
    </button>
  );
};

export default Button;
