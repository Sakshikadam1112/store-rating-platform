import { useState } from 'react';
import { Search, Moon, Sun, ChevronDown } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';

/**
 * Header component
 * @param {{ title: string, onSearch?: (value: string) => void }} props
 */
export default function Header({ title = 'Dashboard', onSearch }) {
  const { theme, toggleTheme } = useTheme();
  const { user, logout } = useAuth();
  const [dropdown, setDropdown] = useState(false);

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 px-4 py-4 backdrop-blur dark:border-slate-800 dark:bg-slate-950/95">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">{title}</h1>
        </div>

        <div className="flex flex-1 flex-col gap-4 sm:flex-row sm:items-center sm:justify-end">
          {onSearch ? (
            <div className="relative w-full sm:max-w-md">
              <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                placeholder="Search stores..."
                onChange={(e) => onSearch(e.target.value)}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm text-slate-900 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-200 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:focus:border-brand-400"
                aria-label="Search"
              />
            </div>
          ) : null}

          <button
            type="button"
            onClick={toggleTheme}
            className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:border-brand-500 hover:text-brand-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            aria-label="Toggle dark mode"
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => setDropdown((prev) => !prev)}
              className="inline-flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 shadow-sm transition hover:border-brand-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              aria-haspopup="menu"
              aria-expanded={dropdown}
            >
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-brand-500 text-white">{user?.name?.charAt(0) || 'U'}</span>
              <span className="hidden sm:block">{user?.name || 'User'}</span>
              <ChevronDown size={18} />
            </button>

            {dropdown ? (
              <div className="absolute right-0 mt-3 w-48 rounded-3xl border border-slate-200 bg-white p-3 shadow-xl dark:border-slate-700 dark:bg-slate-900">
                <a href="/profile" className="block rounded-2xl px-3 py-2 text-sm text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800">Profile</a>
                <button type="button" onClick={logout} className="mt-2 w-full rounded-2xl px-3 py-2 text-left text-sm text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800">Logout</button>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </header>
  );
}
