import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, TrendingUp, Bell, Upload, UserPlus,
  Activity, Shield, ChevronRight
} from 'lucide-react';
import { useTheme } from '../../ThemeContext';
import { Sun, Moon } from 'lucide-react';

const links = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/trends', label: 'Trends', icon: TrendingUp },
  { to: '/alerts', label: 'Alerts', icon: Bell },
  { to: '/upload', label: 'Upload CSV', icon: Upload },
  { to: '/add-patient', label: 'Add Patient', icon: UserPlus },
];

export default function Sidebar() {
  const { dark, toggle } = useTheme();

  return (
    <aside
      style={{ background: 'var(--bg-secondary)', borderRight: '1px solid var(--border)' }}
      className="w-[220px] min-h-screen flex flex-col flex-shrink-0"
    >
      {/* Logo */}
      <div className="p-5 pb-4">
        <div className="flex items-center gap-2.5 mb-1">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ background: 'var(--accent)', boxShadow: '0 0 16px var(--accent-glow)' }}>
            <Shield size={16} color="white" />
          </div>
          <div>
            <p className="font-display font-800 text-sm leading-none" style={{ fontFamily: 'Syne', fontWeight: 800, color: 'var(--text-primary)' }}>
              HealthInsights
            </p>
            <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)', fontFamily: 'JetBrains Mono' }}>v1.0.0</p>
          </div>
        </div>
        <div className="mt-3 h-px" style={{ background: 'var(--border)' }} />
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 flex flex-col gap-1">
        <p className="px-2 py-2 text-xs font-semibold uppercase tracking-widest" style={{ color: 'var(--text-muted)' }}>
          Navigation
        </p>
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            <Icon size={16} />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Bottom */}
      <div className="p-4 border-t" style={{ borderColor: 'var(--border)' }}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full animate-pulse" style={{ background: 'var(--safe)' }} />
            <span className="text-xs" style={{ color: 'var(--text-muted)' }}>API Live</span>
          </div>
          <button onClick={toggle}
            className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors"
            style={{ background: 'var(--border)', color: 'var(--text-secondary)' }}>
            {dark ? <Sun size={14} /> : <Moon size={14} />}
          </button>
        </div>
      </div>
    </aside>
  );
}
