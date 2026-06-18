import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, Home, Star, Users, Box, ChartBar, LogOut, Settings } from 'lucide-react';

const navItems = {
  admin: [
    { label: 'Dashboard', path: '/admin/dashboard', icon: ChartBar },
    { label: 'Users', path: '/admin/users', icon: Users },
    { label: 'Stores', path: '/admin/stores', icon: Box },
  ],
  owner: [
    { label: 'Dashboard', path: '/owner/dashboard', icon: ChartBar },
    { label: 'Stores', path: '/stores', icon: Box },
    { label: 'Ratings', path: '/ratings', icon: Star },
  ],
  user: [
    { label: 'Stores', path: '/stores', icon: Home },
    { label: 'My Ratings', path: '/ratings/my', icon: Star },
    { label: 'Profile', path: '/profile', icon: Settings },
  ],
};

/**
 * Sidebar component
 * @param {{ role: string, onLogout: () => void }} props
 */
export default function Sidebar({ role = 'user', onLogout }) {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const items = navItems[role] || navItems.user;

  return (
    <aside className="relative bg-slate-950 text-slate-100 dark:bg-slate-900">
      <button
        type="button"
        aria-label="Toggle menu"
        className="md:hidden p-3 focus:outline-none focus:ring-2 focus:ring-brand-500"
        onClick={() => setOpen((prev) => !prev)}
      >
        <Menu size={24} />
      </button>

      <div className={`fixed inset-0 z-40 bg-black/60 transition-opacity ${open ? 'opacity-100' : 'pointer-events-none opacity-0'} md:hidden`} onClick={() => setOpen(false)} aria-hidden="true" />

      <nav className={`fixed top-0 left-0 z-50 h-full w-72 transform border-r border-slate-800 bg-slate-950 p-6 transition-transform duration-300 md:relative md:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="mb-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-500 text-white">S</span>
            <div>
              <p className="font-semibold text-white">StoreRank</p>
              <p className="text-xs text-slate-400">Admin panel</p>
            </div>
          </div>
          <button type="button" className="md:hidden text-slate-400" onClick={() => setOpen(false)} aria-label="Close sidebar">
            <LogOut size={20} />
          </button>
        </div>

        <ul className="space-y-1">
          {items.map((item) => {
            const Icon = item.icon;
            const active = location.pathname === item.path;
            return (
              <li key={item.path}>
                <Link
                  to={item.path}
                  className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition-colors ${active ? 'bg-brand-500 text-white shadow-lg' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`}
                  aria-current={active ? 'page' : undefined}
                >
                  <Icon size={18} className={active ? 'text-white' : 'text-slate-400'} />
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="mt-auto pt-8">
          <button
            type="button"
            onClick={onLogout}
            className="flex w-full items-center gap-3 rounded-2xl bg-slate-800 px-4 py-3 text-sm font-medium text-slate-200 hover:bg-slate-700"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </nav>
    </aside>
  );
}
