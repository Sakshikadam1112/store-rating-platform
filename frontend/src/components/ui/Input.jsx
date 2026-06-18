import { forwardRef } from 'react';

/**
 * Input primitive
 * @param {{ label?: string, name: string, type?: string, error?: string, iconLeft?: React.ReactNode, iconRight?: React.ReactNode, register?: any, placeholder?: string }} props
 */
const Input = forwardRef(function Input({ label, name, type = 'text', error, iconLeft, iconRight, register, placeholder }, ref) {
  const inputClass = 'w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-brand-400';
  const registration = typeof register === 'function' ? register(name) : register || {};

  return (
    <div className="space-y-2">
      {label ? <label htmlFor={name} className="text-sm font-medium text-slate-700 dark:text-slate-200">{label}</label> : null}
      <div className="relative">
        {iconLeft ? <div className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-slate-400">{iconLeft}</div> : null}
        <input
          id={name}
          name={name}
          type={type}
          placeholder={placeholder}
          className={`${inputClass} ${iconLeft ? 'pl-12' : ''} ${iconRight ? 'pr-12' : ''}`}
          ref={ref}
          {...registration}
          aria-invalid={!!error}
          aria-describedby={error ? `${name}-error` : undefined}
        />
        {iconRight ? <div className="absolute inset-y-0 right-4 flex items-center text-slate-400">{iconRight}</div> : null}
      </div>
      {error ? <p id={`${name}-error`} className="text-sm text-red-500">{error}</p> : null}
    </div>
  );
});

export default Input;
