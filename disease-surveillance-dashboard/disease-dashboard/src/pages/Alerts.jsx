import { useEffect, useState } from 'react';
import { getAllAlerts } from '../services/api';
import { Card, Spinner, ErrorBanner, Badge } from '../components/ui/index';
import { AlertTriangle, Activity, Shield, Wrench } from 'lucide-react';

function AlertCard({ alert }) {
  const isHigh = alert.alertLevel === 'HIGH';
  const isMed = alert.alertLevel === 'MEDIUM';

  return (
    <div
      className={`rounded-2xl p-5 flex flex-col gap-3 transition-all ${isHigh ? 'alert-pulse' : ''}`}
      style={{
        background: isHigh ? 'var(--danger-glow)' : isMed ? 'rgba(245,158,11,0.08)' : 'var(--bg-card)',
        border: `1px solid ${isHigh ? 'rgba(239,68,68,0.35)' : isMed ? 'rgba(245,158,11,0.3)' : 'var(--border)'}`,
      }}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <AlertTriangle size={16} style={{ color: isHigh ? 'var(--danger)' : isMed ? 'var(--warn)' : 'var(--text-muted)', flexShrink: 0 }} />
          <div>
            <p className="font-display font-bold text-base leading-tight" style={{ fontFamily: 'Syne', color: 'var(--text-primary)' }}>
              {alert.disease}
            </p>
            <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{alert.location} · {alert.date}</p>
          </div>
        </div>
        <Badge level={alert.alertLevel} />
      </div>

      {/* Growth */}
      <div className="flex items-center gap-4">
        <div className="flex-1 h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--border)' }}>
          <div
            className="h-full rounded-full transition-all"
            style={{
              width: `${Math.min(Math.abs(alert.growthRate || 0), 100)}%`,
              background: isHigh ? 'var(--danger)' : isMed ? 'var(--warn)' : 'var(--safe)',
            }}
          />
        </div>
        <span className="font-mono text-sm font-bold" style={{ color: isHigh ? 'var(--danger)' : isMed ? 'var(--warn)' : 'var(--safe)' }}>
          {alert.growthRate != null ? `${alert.growthRate > 0 ? '+' : ''}${alert.growthRate.toFixed(1)}%` : '—'}
        </span>
      </div>

      {/* Equipment */}
      {alert.equipmentRecommendation && (
        <div className="rounded-xl p-3 flex gap-2"
          style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)' }}>
          <Wrench size={13} className="mt-0.5 flex-shrink-0" style={{ color: 'var(--accent)' }} />
          <div>
            <p className="text-xs font-semibold mb-0.5" style={{ color: 'var(--accent)' }}>Recommended Equipment</p>
            <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              {alert.equipmentRecommendation}
            </p>
          </div>
        </div>
      )}

      {/* Message */}
      {alert.message && (
        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{alert.message}</p>
      )}
    </div>
  );
}

export default function Alerts() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [levelFilter, setLevelFilter] = useState('ALL');

  useEffect(() => {
    getAllAlerts()
      .then((r) => {
        const raw = r.data?.data || [];

        // Deduplicate: one alert per disease+location, keeping latest date entry
        // Also prefer higher severity if same date
        const severityRank = { HIGH: 4, MEDIUM: 3, LOW: 2, STABLE: 1 };
        const deduped = Object.values(
          raw.reduce((acc, a) => {
            const key = a.disease + '|' + a.location;
            if (!acc[key]) {
              acc[key] = a;
            } else {
              const existing = acc[key];
              const existingRank = severityRank[existing.alertLevel] || 0;
              const newRank = severityRank[a.alertLevel] || 0;
              // Keep higher severity; if same severity, keep latest date
              if (newRank > existingRank ||
                (newRank === existingRank && new Date(a.date) > new Date(existing.date))) {
                acc[key] = a;
              }
            }
            return acc;
          }, {})
        );

        // Sort: HIGH → MEDIUM → LOW → STABLE
        deduped.sort((a, b) =>
          (severityRank[b.alertLevel] || 0) - (severityRank[a.alertLevel] || 0)
        );

        setAlerts(deduped);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const counts = {
    HIGH: alerts.filter((a) => a.alertLevel === 'HIGH').length,
    MEDIUM: alerts.filter((a) => a.alertLevel === 'MEDIUM').length,
    LOW: alerts.filter((a) => a.alertLevel === 'LOW').length,
    STABLE: alerts.filter((a) => a.alertLevel === 'STABLE').length,
  };

  const filtered = levelFilter === 'ALL' ? alerts : alerts.filter((a) => a.alertLevel === levelFilter);

  return (
    <div className="flex flex-col gap-6 animate-slide-up">
      <ErrorBanner message={error} />

      {/* Summary cards */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          { level: 'HIGH', count: counts.HIGH, color: 'var(--danger)', bg: 'var(--danger-glow)', border: 'rgba(239,68,68,0.3)' },
          { level: 'MEDIUM', count: counts.MEDIUM, color: 'var(--warn)', bg: 'rgba(245,158,11,0.1)', border: 'rgba(245,158,11,0.3)' },
          { level: 'LOW', count: counts.LOW, color: 'var(--safe)', bg: 'rgba(16,185,129,0.1)', border: 'rgba(16,185,129,0.3)' },
          { level: 'STABLE', count: counts.STABLE, color: 'var(--text-muted)', bg: 'var(--border)', border: 'var(--border)' },
        ].map(({ level, count, color, bg, border }) => (
          <button
            key={level}
            onClick={() => setLevelFilter(levelFilter === level ? 'ALL' : level)}
            className="rounded-2xl p-4 text-left transition-all"
            style={{
              background: bg,
              border: `1px solid ${levelFilter === level ? color : border}`,
              cursor: 'pointer',
              transform: levelFilter === level ? 'scale(0.98)' : 'scale(1)',
            }}
          >
            <p className="text-2xl font-display font-bold" style={{ fontFamily: 'Syne', color }}>
              {count}
            </p>
            <p className="text-xs font-semibold mt-1" style={{ color }}>{level}</p>
          </button>
        ))}
      </div>

      {/* Filter bar */}
      <div className="flex items-center gap-2">
        {['ALL', 'HIGH', 'MEDIUM', 'LOW', 'STABLE'].map((l) => (
          <button key={l} onClick={() => setLevelFilter(l)}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold transition-all"
            style={{
              background: levelFilter === l ? 'var(--accent)' : 'var(--bg-card)',
              color: levelFilter === l ? 'white' : 'var(--text-muted)',
              border: `1px solid ${levelFilter === l ? 'var(--accent)' : 'var(--border)'}`,
            }}>
            {l} {l !== 'ALL' && `(${counts[l] ?? 0})`}
          </button>
        ))}
        <span className="ml-auto text-xs" style={{ color: 'var(--text-muted)' }}>
          {filtered.length} of {alerts.length} locations shown
        </span>
      </div>

      {loading ? <Spinner center /> : (
        filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <Shield size={40} style={{ color: 'var(--safe)' }} />
            <p style={{ color: 'var(--text-muted)' }} className="text-sm">No alerts for this level</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
            {filtered.map((a, i) => <AlertCard key={i} alert={a} />)}
          </div>
        )
      )}
    </div>
  );
}
