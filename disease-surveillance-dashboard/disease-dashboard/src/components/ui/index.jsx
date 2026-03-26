import { Loader2, AlertTriangle } from 'lucide-react';

export function StatCard({ icon: Icon, label, value, sub, color = 'accent', trend }) {
  const colorMap = {
    accent: { bg: 'var(--accent-glow)', color: 'var(--accent)', border: 'var(--border-active)' },
    danger: { bg: 'var(--danger-glow)', color: 'var(--danger)', border: 'rgba(239,68,68,0.3)' },
    warn: { bg: 'rgba(245,158,11,0.12)', color: 'var(--warn)', border: 'rgba(245,158,11,0.3)' },
    safe: { bg: 'rgba(16,185,129,0.12)', color: 'var(--safe)', border: 'rgba(16,185,129,0.3)' },
  };
  const c = colorMap[color] || colorMap.accent;

  return (
    <div className="stat-card rounded-2xl p-5 animate-slide-up">
      <div className="flex items-start justify-between mb-4">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center"
          style={{ background: c.bg, border: `1px solid ${c.border}` }}>
          <Icon size={18} style={{ color: c.color }} />
        </div>
        {trend !== undefined && (
          <span className="text-xs font-semibold" style={{ color: trend >= 0 ? 'var(--danger)' : 'var(--safe)' }}>
            {trend >= 0 ? '↑' : '↓'} {Math.abs(trend)}%
          </span>
        )}
      </div>
      <p className="text-3xl font-display font-bold mb-1" style={{ fontFamily: 'Syne', color: 'var(--text-primary)' }}>
        {value ?? '—'}
      </p>
      <p className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>{label}</p>
      {sub && <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>{sub}</p>}
    </div>
  );
}

export function Card({ children, className = '', title, action }) {
  return (
    <div className={`rounded-2xl p-5 ${className}`}
      style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
      {(title || action) && (
        <div className="flex items-center justify-between mb-4">
          {title && <h3 className="section-title">{title}</h3>}
          {action}
        </div>
      )}
      {children}
    </div>
  );
}

export function Spinner({ size = 20, center = false }) {
  return (
    <div className={center ? 'flex items-center justify-center py-16' : ''}>
      <Loader2 size={size} className="animate-spin" style={{ color: 'var(--accent)' }} />
    </div>
  );
}

export function EmptyState({ message = 'No data found', icon: Icon = AlertTriangle }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-3">
      <Icon size={32} style={{ color: 'var(--text-muted)' }} />
      <p style={{ color: 'var(--text-muted)' }} className="text-sm">{message}</p>
    </div>
  );
}

export function ErrorBanner({ message }) {
  if (!message) return null;
  return (
    <div className="rounded-xl px-4 py-3 mb-4 flex items-center gap-2 text-sm"
      style={{ background: 'var(--danger-glow)', border: '1px solid rgba(239,68,68,0.3)', color: 'var(--danger)' }}>
      <AlertTriangle size={14} />
      {message}
    </div>
  );
}

export function Badge({ level }) {
  const map = { HIGH: 'badge-high', MEDIUM: 'badge-medium', LOW: 'badge-low', STABLE: 'badge-stable' };
  return <span className={map[level] || 'badge-stable'}>{level}</span>;
}

export function Select({ value, onChange, options, label }) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && <label className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>{label}</label>}
      <select value={value} onChange={(e) => onChange(e.target.value)}
        className="input-field" style={{ cursor: 'pointer' }}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </div>
  );
}
