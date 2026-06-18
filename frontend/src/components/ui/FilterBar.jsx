import { useState } from 'react';

/**
 * FilterBar component
 * @param {{ sortBy: string, sortOrder: string, minRating: string, onChange: (values: any)=>void, onApply: ()=>void }} props
 */
export default function FilterBar({ sortBy = 'name', sortOrder = 'asc', minRating = '0', onChange, onApply }) {
  return (
    <div className="grid gap-4 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-950 sm:grid-cols-[1fr_auto]">
      <div className="grid gap-4 sm:grid-cols-3">
        <label className="space-y-2 text-sm text-slate-700 dark:text-slate-200">
          <span>Sort by</span>
          <select className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100" value={sortBy} onChange={(e) => onChange?.({ sortBy: e.target.value })}>
            <option value="name">Name</option>
            <option value="rating">Rating</option>
            <option value="created_at">Created</option>
          </select>
        </label>
        <label className="space-y-2 text-sm text-slate-700 dark:text-slate-200">
          <span>Order</span>
          <select className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100" value={sortOrder} onChange={(e) => onChange?.({ sortOrder: e.target.value })}>
            <option value="asc">Ascending</option>
            <option value="desc">Descending</option>
          </select>
        </label>
        <label className="space-y-2 text-sm text-slate-700 dark:text-slate-200">
          <span>Min Rating</span>
          <select className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100" value={minRating} onChange={(e) => onChange?.({ minRating: e.target.value })}>
            <option value="0">Any</option>
            <option value="1">1+</option>
            <option value="2">2+</option>
            <option value="3">3+</option>
            <option value="4">4+</option>
            <option value="5">5</option>
          </select>
        </label>
      </div>
      <div className="flex items-end justify-end">
        <button type="button" onClick={onApply} className="inline-flex h-12 items-center justify-center rounded-2xl bg-brand-600 px-6 text-sm font-semibold text-white transition hover:bg-brand-700">
          Apply Filters
        </button>
      </div>
    </div>
  );
}
