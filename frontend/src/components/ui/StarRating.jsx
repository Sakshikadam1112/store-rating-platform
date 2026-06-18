import { useMemo } from 'react';
import { Star } from 'lucide-react';

/**
 * StarRating component
 * @param {{ value: number, onChange?: (value:number)=>void, interactive?: boolean, max?: number, size?: number }} props
 */
export default function StarRating({ value = 0, onChange, interactive = false, max = 5, size = 20 }) {
  const stars = useMemo(() => {
    const filled = Math.floor(value);
    const hasHalf = value - filled >= 0.5;
    return Array.from({ length: max }).map((_, index) => {
      const starValue = index + 1;
      if (starValue <= filled) return 'full';
      if (starValue === filled + 1 && hasHalf) return 'half';
      return 'empty';
    });
  }, [value, max]);

  return (
    <div className="flex items-center gap-1" aria-label={`Rating ${value} out of ${max}`} role="radiogroup">
      {stars.map((state, index) => (
        <button
          key={index}
          type="button"
          onClick={() => interactive && onChange?.(index + 1)}
          className={`relative inline-flex items-center justify-center rounded-full transition ${interactive ? 'cursor-pointer hover:text-brand-500' : 'cursor-default'}`}
          aria-checked={state !== 'empty'}
          role={interactive ? 'radio' : 'img'}
        >
          <Star size={size} className={state === 'full' ? 'text-amber-400' : state === 'half' ? 'text-amber-300' : 'text-slate-300'} />
          {state === 'half' ? <span className="absolute left-0 h-full w-1/2 overflow-hidden text-amber-400"><Star size={size} /></span> : null}
        </button>
      ))}
    </div>
  );
}
