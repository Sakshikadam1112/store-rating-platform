/**
 * SkeletonLoader component
 * @param {{ width?: string, height?: string, rounded?: string }} props
 */
export default function SkeletonLoader({ width = '100%', height = '1rem', rounded = 'xl' }) {
  return (
    <div className={`animate-pulse rounded-${rounded} bg-slate-200 dark:bg-slate-800`} style={{ width, height }} aria-hidden="true" />
  );
}
