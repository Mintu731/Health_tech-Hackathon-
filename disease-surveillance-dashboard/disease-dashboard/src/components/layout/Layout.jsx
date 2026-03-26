import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import { RefreshCw } from 'lucide-react';

const titles = {
  '/': 'Dashboard',
  '/trends': 'Disease Trends',
  '/alerts': 'Alert Center',
  '/upload': 'Upload CSV',
  '/add-patient': 'Add Patient',
};

export default function Layout() {
  const { pathname } = useLocation();
  const title = titles[pathname] || 'Dashboard';

  return (
    <div className="flex min-h-screen" style={{ background: 'var(--bg-primary)' }}>
      <Sidebar />
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <header className="flex items-center justify-between px-8 py-4 border-b"
          style={{ borderColor: 'var(--border)', background: 'var(--bg-secondary)' }}>
          <h1 className="page-title">{title}</h1>
          <div className="flex items-center gap-3">
            <div className="text-xs px-3 py-1.5 rounded-lg font-mono"
              style={{ background: 'var(--bg-card)', color: 'var(--text-muted)', border: '1px solid var(--border)' }}>
              {new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
            </div>
          </div>
        </header>

        {/* Page content */}
        <div className="flex-1 overflow-y-auto p-8 animate-fade-in">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
