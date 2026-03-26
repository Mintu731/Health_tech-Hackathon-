import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';

const COLORS = ['#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

const tooltipStyle = {
  backgroundColor: 'var(--bg-card)',
  border: '1px solid var(--border)',
  borderRadius: 10,
  color: 'var(--text-primary)',
  fontFamily: 'DM Sans',
  fontSize: 12,
};

export function DiseaseLineChart({ data }) {
  if (!data?.length) return null;

  // Group by disease
  const diseases = [...new Set(data.map((d) => d.disease))];
  const dates = [...new Set(data.map((d) => d.date))].sort();

  const chartData = dates.map((date) => {
    const obj = { date };
    diseases.forEach((disease) => {
      const found = data.find((d) => d.date === date && d.disease === disease);
      obj[disease] = found?.currentCount ?? null;
    });
    return obj;
  });

  return (
    <ResponsiveContainer width="100%" height={260}>
      <LineChart data={chartData}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
        <XAxis dataKey="date" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} tickLine={false} />
        <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
        <Tooltip contentStyle={tooltipStyle} />
        <Legend wrapperStyle={{ fontSize: 12, color: 'var(--text-secondary)' }} />
        {diseases.map((d, i) => (
          <Line
            key={d} type="monotone" dataKey={d}
            stroke={COLORS[i % COLORS.length]}
            strokeWidth={2.5} dot={{ r: 3 }} activeDot={{ r: 5 }}
            connectNulls
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
}

export function RegionBarChart({ data }) {
  if (!data?.length) return null;

  // Group cases by location
  const locationMap = {};
  data.forEach(({ location, currentCount }) => {
    locationMap[location] = (locationMap[location] || 0) + (currentCount || 0);
  });

  const chartData = Object.entries(locationMap)
    .map(([location, cases]) => ({ location, cases }))
    .sort((a, b) => b.cases - a.cases)
    .slice(0, 8);

  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={chartData} barSize={28}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
        <XAxis dataKey="location" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} tickLine={false} />
        <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
        <Tooltip contentStyle={tooltipStyle} />
        <Bar dataKey="cases" radius={[6, 6, 0, 0]}>
          {chartData.map((_, i) => (
            <Cell key={i} fill={COLORS[i % COLORS.length]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export function DiseasePieChart({ data }) {
  if (!data?.length) return null;

  const diseaseMap = {};
  data.forEach(({ disease, currentCount }) => {
    diseaseMap[disease] = (diseaseMap[disease] || 0) + (currentCount || 0);
  });

  const chartData = Object.entries(diseaseMap).map(([name, value]) => ({ name, value }));

  return (
    <ResponsiveContainer width="100%" height={260}>
      <PieChart>
        <Pie
          data={chartData} cx="50%" cy="50%"
          innerRadius={55} outerRadius={90}
          paddingAngle={4} dataKey="value"
        >
          {chartData.map((_, i) => (
            <Cell key={i} fill={COLORS[i % COLORS.length]} stroke="transparent" />
          ))}
        </Pie>
        <Tooltip contentStyle={tooltipStyle} />
        <Legend
          iconType="circle" iconSize={8}
          wrapperStyle={{ fontSize: 12, color: 'var(--text-secondary)' }}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}

export function GrowthBarChart({ data }) {
  if (!data?.length) return null;

  // Only entries with real positive growth (not 0%) are worth showing in the chart
  const withGrowth = data
    .filter((d) => d.growthRate != null && d.growthRate > 0)
    .sort((a, b) => Math.abs(b.growthRate) - Math.abs(a.growthRate))
    .slice(0, 10);

  // Fallback: if all growth rates are null/zero, show top by case count
  const source = withGrowth.length > 0 ? withGrowth : data.slice(0, 10);

  const chartData = source.map((d) => ({
    label: `${d.disease} / ${d.location}`,
    growth: d.growthRate != null ? parseFloat(d.growthRate.toFixed(1)) : 0,
    cases: d.totalCases ?? d.currentCount ?? 0,
  }));

  const hasGrowthData = withGrowth.length > 0;

  return (
    <ResponsiveContainer width="100%" height={Math.max(260, chartData.length * 34 + 40)}>
      <BarChart data={chartData} layout="vertical" barSize={18}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
        <XAxis
          type="number"
          tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
          tickLine={false}
          tickFormatter={(v) => hasGrowthData ? `${v}%` : v}
        />
        <YAxis
          type="category"
          dataKey="label"
          tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
          width={160}
          tickLine={false}
        />
        <Tooltip
          contentStyle={tooltipStyle}
          formatter={(v, name) => hasGrowthData ? [`${v}%`, 'Growth Rate'] : [v, 'Total Cases']}
        />
        <Bar dataKey={hasGrowthData ? 'growth' : 'cases'} radius={[0, 6, 6, 0]}>
          {chartData.map((d, i) => (
            <Cell
              key={i}
              fill={
                hasGrowthData
                  ? (d.growth > 30 ? '#ef4444' : d.growth > 10 ? '#f59e0b' : '#10b981')
                  : COLORS[i % COLORS.length]
              }
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
