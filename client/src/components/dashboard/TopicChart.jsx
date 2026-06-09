import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts'

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4', '#f97316', '#6366f1']

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="card px-3 py-2 text-xs shadow-card-md">
      <p className="font-medium text-surface-800 dark:text-surface-200">{label || payload[0]?.name}</p>
      <p className="text-blue-500 mt-0.5">{payload[0]?.value} problems</p>
    </div>
  )
}

export function TopicBarChart({ data }) {
  const top10 = [...(data || [])].slice(0, 10)
  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={top10} layout="vertical" margin={{ left: 0, right: 16, top: 4, bottom: 4 }}>
        <XAxis type="number" hide />
        <YAxis
          type="category"
          dataKey="_id"
          width={120}
          tick={{ fontSize: 11, fill: 'currentColor' }}
          className="text-surface-500 dark:text-surface-400"
        />
        <Tooltip content={<CustomTooltip />} cursor={{ fill: 'transparent' }} />
        <Bar dataKey="count" radius={[0, 4, 4, 0]} maxBarSize={16}>
          {top10.map((_, i) => (
            <Cell key={i} fill={COLORS[i % COLORS.length]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}

export function DifficultyPieChart({ easy = 0, medium = 0, hard = 0 }) {
  const data = [
    { name: 'Easy', value: easy },
    { name: 'Medium', value: medium },
    { name: 'Hard', value: hard },
  ].filter((d) => d.value > 0)

  const PIE_COLORS = { Easy: '#10b981', Medium: '#f59e0b', Hard: '#ef4444' }

  if (data.length === 0) {
    return (
      <div className="h-40 flex items-center justify-center text-sm text-surface-400">
        No data yet
      </div>
    )
  }

  return (
    <ResponsiveContainer width="100%" height={180}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={48}
          outerRadius={72}
          paddingAngle={3}
          dataKey="value"
        >
          {data.map((entry) => (
            <Cell key={entry.name} fill={PIE_COLORS[entry.name]} />
          ))}
        </Pie>
        <Tooltip content={<CustomTooltip />} />
        <Legend
          formatter={(value) => <span className="text-xs text-surface-500 dark:text-surface-400">{value}</span>}
        />
      </PieChart>
    </ResponsiveContainer>
  )
}
