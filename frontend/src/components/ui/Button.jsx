import { Loader2 } from 'lucide-react';

/**
 * Button primitive
 * @param {{ as?: any, variant?: string, size?: string, loading?: boolean, disabled?: boolean, className?: string, children: React.ReactNode, type?: string, [key:string]: any }} props
 */
export default function Button({ as: Component = 'button', variant = 'primary', size = 'md', loading = false, disabled = false, className = '', children, type = 'button', ...props }) {
  const base = 'inline-flex items-center justify-center rounded-2xl font-semibold transition focus:outline-none focus:ring-2 focus:ring-brand-500 disabled:cursor-not-allowed disabled:opacity-60';
  const variants = {
    primary: 'bg-brand-600 text-white hover:bg-brand-700',
    secondary: 'bg-slate-200 text-slate-900 hover:bg-slate-300 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700',
    danger: 'bg-red-600 text-white hover:bg-red-700',
    ghost: 'bg-transparent text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800',
  };
  const sizes = {
    sm: 'px-3 py-2 text-sm',
    md: 'px-4 py-3 text-sm',
    lg: 'px-6 py-3 text-base',
  };

  return (
    <Component
      type={Component === 'button' ? type : undefined}
      disabled={Component === 'button' ? disabled || loading : undefined}
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
      aria-busy={loading}
      {...props}
    >
      {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
      {children}
    </Component>
  );
}
