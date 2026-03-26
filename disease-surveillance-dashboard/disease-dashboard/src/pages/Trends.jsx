import { useEffect, useState } from 'react';
import { getTrends } from '../services/api';
import { Card, Spinner, ErrorBanner, Badge } from '../components/ui/index';
import { DiseaseLineChart, GrowthBarChart } from '../components/charts/index';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

export default function Trends() {
  const [trends, setTrends] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filterLocation, setFilterLocation] = useState('');
  const [filterDisease, setFilterDisease] = useState('');

  const diseases = [...new Set(trends.map((t) => t.disease))];
  const locations = [...new Set(trends.map((t) => t.location))].sort();

  const fetchTrends = () => {
    setLoading(true);
    getTrends()
      .then((r) => setTrends(r.data?.data || []))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchTrends(); }, []);

  const filtered = trends.filter((t) => {
    if (filterDisease && t.disease !== filterDisease) return false;
    if (filterLocation && t.location !== filterLocation) return false;
    return true;
  });

  // Deduplicate: one row per disease+location keeping latest date & growth rate, summing cases
  const summary = Object.values(
    filtered.reduce((acc, t) => {
      const key = t.disease + '|' + t.location;
      if (!acc[key]) {
        acc[key] = { ...t, totalCases: t.currentCount };
      } else {
        acc[key].totalCases += t.currentCount;
        if (new Date(t.date) > new Date(acc[key].date)) {
          acc[key].date = t.date;
          acc[key].growthRate = t.growthRate;
        }
      }
      return acc;
    }, {})
  ).sort((a, b) => b.totalCases - a.totalCases);

  // Table Deduplicate: Group by disease and date to compute true aggregate growth rates
  const diseaseDateMap = filtered.reduce((acc, t) => {
    if (!acc[t.disease]) acc[t.disease] = {};
    if (!acc[t.disease][t.date]) acc[t.disease][t.date] = 0;
    acc[t.disease][t.date] += t.currentCount;
    return acc;
  }, {});

  const tableSummary = Object.keys(diseaseDateMap).map(disease => {
    const dates = Object.keys(diseaseDateMap[disease]).sort();
    const latestDate = dates[dates.length - 1];
    const prevDate = dates.length > 1 ? dates[dates.length - 2] : null;
    
    const totalCases = dates.reduce((sum, d) => sum + diseaseDateMap[disease][d], 0);
    const latestCount = diseaseDateMap[disease][latestDate];
    const prevCount = prevDate ? diseaseDateMap[disease][prevDate] : null;
    
    let growthRate = null;
    if (prevCount != null && prevCount > 0) {
      growthRate = ((latestCount - prevCount) / prevCount) * 100;
    }
    
    return {
      disease,
      date: latestDate,
      totalCases,
      growthRate
    };
  }).sort((a, b) => b.totalCases - a.totalCases);

  const getIcon = (rate) => {
    if (rate == null) return <Minus size={14} style={{ color: 'var(--text-muted)' }} />;
    if (rate > 0) return <TrendingUp size={14} style={{ color: 'var(--danger)' }} />;
    return <TrendingDown size={14} style={{ color: 'var(--safe)' }} />;
  };

  const getAlertLevel = (rate) => {
    if (rate == null) return 'STABLE';
    if (rate > 30) return 'HIGH';
    if (rate > 10) return 'MEDIUM';
    if (rate > 0) return 'LOW';
    return 'STABLE';
  };

  return (
    <div className="flex flex-col gap-6 animate-slide-up">
      <ErrorBanner message={error} />

      {/* Filters */}
      <Card>
        <div className="flex flex-wrap items-end gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>Filter by Location</label>
            <select className="input-field" style={{ width: 160 }}
              value={filterLocation} onChange={(e) => setFilterLocation(e.target.value)}>
              <option value="">All Locations</option>
              {locations.map((l) => <option key={l} value={l}>{l}</option>)}
            </select>
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>Filter by Disease</label>
            <select className="input-field" style={{ width: 180 }}
              value={filterDisease} onChange={(e) => setFilterDisease(e.target.value)}>
              <option value="">All Diseases</option>
              {diseases.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          <button className="btn-primary" onClick={fetchTrends}>
            Apply Filters
          </button>
          <button
            onClick={() => { setFilterLocation(''); setFilterDisease(''); fetchTrends(); }}
            className="text-sm px-4 py-2 rounded-xl transition-colors"
            style={{ background: 'var(--border)', color: 'var(--text-secondary)' }}>
            Reset
          </button>
        </div>
      </Card>

      {loading ? <Spinner center /> : (
        <>
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
            <Card title="Disease Cases Over Time">
              <DiseaseLineChart data={filtered} />
            </Card>
            <Card title="Top Growth Rates">
              <GrowthBarChart data={summary} />
            </Card>
          </div>

          {/* Trend table */}
          <Card title="Trend Records" action={
            <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
              {tableSummary.length} unique diseases
            </span>
          }>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border)' }}>
                    {['Disease', 'Latest Date', 'Total Cases', 'Latest Growth Rate', 'Alert Level'].map((h) => (
                      <th key={h} className="pb-3 text-left font-semibold text-xs uppercase tracking-wider pr-4"
                        style={{ color: 'var(--text-muted)' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {tableSummary.slice(0, 50).map((t, i) => (
                    <tr key={i}
                      style={{ borderBottom: '1px solid var(--border)' }}
                      onMouseEnter={(e) => e.currentTarget.style.background = 'var(--border)'}
                      onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                    >
                      <td className="py-3 pr-4 font-semibold" style={{ color: 'var(--text-primary)' }}>{t.disease}</td>
                      <td className="py-3 pr-4 font-mono text-xs" style={{ color: 'var(--text-muted)' }}>{t.date}</td>
                      <td className="py-3 pr-4 font-semibold" style={{ color: 'var(--accent)' }}>{t.totalCases}</td>
                      <td className="py-3 pr-4">
                        <div className="flex items-center gap-1.5">
                          {getIcon(t.growthRate)}
                          <span style={{
                            color: t.growthRate == null ? 'var(--text-muted)' :
                              t.growthRate > 0 ? 'var(--danger)' : 'var(--safe)'
                          }}>
                            {t.growthRate != null ? `${t.growthRate > 0 ? '+' : ''}${t.growthRate.toFixed(1)}%` : '—'}
                          </span>
                        </div>
                      </td>
                      <td className="py-3"><Badge level={getAlertLevel(t.growthRate)} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {tableSummary.length === 0 && (
                <p className="text-center py-8 text-sm" style={{ color: 'var(--text-muted)' }}>No trend data available.</p>
              )}
            </div>
          </Card>
        </>
      )}
    </div>
  );
}
