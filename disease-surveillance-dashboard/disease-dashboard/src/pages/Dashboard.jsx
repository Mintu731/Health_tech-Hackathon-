import { useEffect, useState } from 'react';
import { getPatientStats, getTrends, getHighAlerts, getPatients } from '../services/api';
import { StatCard, Card, Spinner, ErrorBanner, Badge } from '../components/ui/index';
import { DiseaseLineChart, RegionBarChart, DiseasePieChart } from '../components/charts/index';
import { Users, Activity, MapPin, AlertTriangle, Cpu, TrendingUp } from 'lucide-react';

function calcAvgBMI(patients) {
  if (!patients?.length) return '—';
  const valid = patients.filter((p) => p.height && p.weight && p.height > 0);
  if (!valid.length) return '—';
  const avg = valid.reduce((sum, p) => sum + p.weight / Math.pow(p.height / 100, 2), 0) / valid.length;
  return avg.toFixed(1);
}

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [trends, setTrends] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      getPatientStats().catch(() => ({ data: { data: null } })),
      getTrends().catch(() => ({ data: { data: [] } })),
      getHighAlerts().catch(() => ({ data: { data: [] } })),
      getPatients().catch(() => ({ data: { data: [] } })),
    ])
      .then(([s, t, a, p]) => {
        setStats(s.data?.data);
        setTrends(t.data?.data || []);
        setAlerts(a.data?.data || []);
        setPatients(p.data?.data || []);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner center />;

  const topDisease = stats?.diseases?.[0] || '—';
  const topLocation = stats?.locations?.[0] || '—';

  return (
    <div className="flex flex-col gap-6 animate-slide-up">
      <ErrorBanner message={error} />

      {/* Stat cards */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard icon={Users} label="Total Patients" value={stats?.totalPatients ?? '—'} color="accent" />
        <StatCard icon={Activity} label="Top Disease" value={topDisease} sub={`${stats?.distinctDiseases ?? 0} diseases tracked`} color="warn" />
        <StatCard icon={MapPin} label="High Risk Area" value={topLocation} sub={`${stats?.distinctLocations ?? 0} locations`} color="danger" />
        <StatCard icon={Cpu} label="Avg BMI" value={calcAvgBMI(patients)} sub="Across all patients" color="safe" />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <Card title="Disease Trends Over Time" className="xl:col-span-2">
          <DiseaseLineChart data={trends} />
        </Card>
        <Card title="Disease Distribution">
          <DiseasePieChart data={trends} />
        </Card>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        {/* Region bar */}
        <Card title="Cases by Region">
          <RegionBarChart data={trends} />
        </Card>

        {/* High alerts panel */}
        <Card title="Active High Alerts"
          action={
            alerts.length > 0 && (
              <span className="badge-high">{alerts.length} active</span>
            )
          }>
          {alerts.length === 0 ? (
            <div className="flex items-center justify-center h-40 gap-2" style={{ color: 'var(--safe)' }}>
              <Activity size={18} /> <span className="text-sm">No high alerts — all clear</span>
            </div>
          ) : (
            <div className="flex flex-col gap-3 max-h-60 overflow-y-auto pr-1">
              {alerts.map((a, i) => (
                <div key={i} className="rounded-xl p-3 flex items-start gap-3"
                  style={{ background: 'var(--danger-glow)', border: '1px solid rgba(239,68,68,0.2)' }}>
                  <AlertTriangle size={16} className="mt-0.5 flex-shrink-0" style={{ color: 'var(--danger)' }} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>{a.disease}</span>
                      <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{a.location}</span>
                    </div>
                    <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                      Growth: <strong style={{ color: 'var(--danger)' }}>+{a.growthRate?.toFixed(1)}%</strong> on {a.date}
                    </p>
                    <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
                      🔧 {a.equipmentRecommendation}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Recent patients table */}
      <Card title="Recent Patients" action={
        <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{patients.length} total</span>
      }>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)' }}>
                {['Patient ID', 'Name', 'Age', 'Disease', 'Location', 'Severity', 'Date'].map((h) => (
                  <th key={h} className="pb-3 text-left font-semibold text-xs uppercase tracking-wider pr-4"
                    style={{ color: 'var(--text-muted)' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {patients.slice(0, 8).map((p, i) => (
                <tr key={i} className="transition-colors"
                  style={{ borderBottom: '1px solid var(--border)' }}
                  onMouseEnter={(e) => e.currentTarget.style.background = 'var(--border)'}
                  onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                >
                  <td className="py-3 pr-4 font-mono text-xs" style={{ color: 'var(--accent)' }}>{p.patientId}</td>
                  <td className="py-3 pr-4 font-medium" style={{ color: 'var(--text-primary)' }}>{p.name}</td>
                  <td className="py-3 pr-4" style={{ color: 'var(--text-secondary)' }}>{p.age}</td>
                  <td className="py-3 pr-4" style={{ color: 'var(--text-primary)' }}>{p.disease}</td>
                  <td className="py-3 pr-4" style={{ color: 'var(--text-secondary)' }}>{p.location}</td>
                  <td className="py-3 pr-4">
                    <Badge level={p.severity} />
                  </td>
                  <td className="py-3" style={{ color: 'var(--text-muted)', fontSize: 12 }}>{p.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {patients.length === 0 && (
            <p className="text-center py-8 text-sm" style={{ color: 'var(--text-muted)' }}>No patients yet. Upload a CSV to get started.</p>
          )}
        </div>
      </Card>
    </div>
  );
}
