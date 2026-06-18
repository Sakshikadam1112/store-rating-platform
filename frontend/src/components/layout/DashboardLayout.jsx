import Sidebar from './Sidebar';
import Header from './Header';
import { useAuth } from '../../context/AuthContext';

/**
 * Dashboard layout wraps sidebar, header, and main content
 * @param {{ title?: string, children: React.ReactNode, onSearch?: (value:string)=>void }} props
 */
export default function DashboardLayout({ title = 'Dashboard', children, onSearch }) {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <div className="grid min-h-screen grid-cols-1 md:grid-cols-[280px_1fr]">
        <Sidebar role={user?.role || 'user'} onLogout={logout} />
        <div className="flex min-h-screen flex-col">
          <Header title={title} onSearch={onSearch} />
          <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
