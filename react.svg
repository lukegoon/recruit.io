import { useMemo } from 'react'
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis,
  Tooltip, ResponsiveContainer, CartesianGrid
} from 'recharts'
import { REGISTRY, WEEKS, getWeeklyTeamTotals, getActiveRecruiters } from '../data/loader'

const C = {
  tooltip: { backgroundColor: '#13161D', border: '1px solid #2A3048', borderRadius: 6, fontSize: 11, color: '#F0F4FF' },
}

export default function Dashboard({ weekIdxs, onOpenProfile }) {
  const all = useMemo(() => getActiveRecruiters(weekIdxs), [weekIdxs])
  const weeklyTotals = useMemo(() => getWeeklyTeamTotals(), [])

  const totalHires = REGISTRY.filter(r => r.weeks.some(w => w?.hires != null))
    .reduce((s, r) => s + r.weeks.reduce((a, w) => a + (w?.hires || 0), 0), 0)

  const bestWeek = weeklyTotals.reduce((a, b) => b.hires > a.hires ? b : a)
  const avgPerWk = (weeklyTotals.reduce((s, w) => s + w.hires, 0) / 6).toFixed(1)

  const sorted = [...all].sort((a, b) => b.hires - a.hires)

  // Funnel data (avg per recruiter across 6 weeks)
  const n = all.length || 1
  const funnelStages = [
    { label: 'Calls', value: Math.round(all.reduce((s, r) => s + r.calls, 0) / n) },
    { label: 'Contacts', value: Math.round(all.reduce((s, r) => s + r.contacts, 0) / n) },
    { label: 'Scheduled', value: Math.round(all.reduce((s, r) => s + r.sch, 0) / n) },
    { label: 'Confirmed', value: Math.round(all.reduce((s, r) => s + r.conf, 0) / n) },
    { label: 'Hires', value: Math.round(all.reduce((s, r) => s + r.hires, 0) / n) },
  ]
  const maxFunnel = funnelStages[0].value || 1

  const heatmapData = REGISTRY
    .filter(r => r.weeks.some(w => w?.hires != null))
    .sort((a, b) => b.weeks.reduce((s, w) => s + (w?.hires || 0), 0) - a.weeks.reduce((s, w) => s + (w?.hires || 0), 0))

  return (
    <div>
      <div className="section-title">Team Health Dashboard</div>

      <div className="kpi-grid">
        <div className="kpi">
          <div className="kpi-label">Total Hires (6wk)</div>
          <div className="kpi-value">{totalHires}</div>
          <div className="kpi-sub">All tracked recruiters</div>
        </div>
        <div className="kpi">
          <div className="kpi-label">Avg Hires / Week</div>
          <div className="kpi-value">{avgPerWk}</div>
          <div className="kpi-sub">Team aggregate</div>
        </div>
        <div className="kpi">
          <div className="kpi-label">Best Week</div>
          <div className="kpi-value" style={{ fontSize: 20 }}>{bestWeek.week}</div>
          <div className="kpi-sub">{bestWeek.hires} total hires</div>
        </div>
        <div className="kpi">
          <div className="kpi-label">Top Recruiter</div>
          <div className="kpi-value" style={{ fontSize: 18 }}>{sorted[0]?.name.split(' ')[0]}</div>
          <div className="kpi-sub">{sorted[0]?.hires} hires (period)</div>
        </div>
        <div className="kpi">
          <div className="kpi-label">Active Recruiters</div>
          <div className="kpi-value">{all.length}</div>
          <div className="kpi-sub">With tracked hires</div>
        </div>
      </div>

      {/* Heatmap */}
      <div className="card mb-16">
        <div className="card-title">Weekly Hires Heatmap</div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Recruiter</th>
                {WEEKS.map(w => <th key={w}>{w}</th>)}
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {heatmapData.map(r => {
                const tot = r.weeks.reduce((s, w) => s + (w?.hires || 0), 0)
                const maxH = Math.max(...r.weeks.map(w => w?.hires || 0), 1)
                return (
                  <tr key={r.name}>
                    <td className="name-link" onClick={() => onOpenProfile(r.name)}>{r.name}</td>
                    {r.weeks.map((w, i) => {
                      if (w?.hires == null) return <td key={i} className="text-muted">—</td>
                      const intensity = w.hires / maxH
                      const bg = `rgba(0,229,255,${(0.08 + intensity * 0.65).toFixed(2)})`
                      return (
                        <td key={i} style={{ background: bg, textAlign: 'center', fontWeight: 700, borderRadius: 3 }}>
                          {w.hires}
                        </td>
                      )
                    })}
                    <td className="fw-bold text-gold">{tot}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid-2">
        {/* Funnel */}
        <div className="card">
          <div className="card-title">Avg Hires Funnel (per recruiter, selected period)</div>
          {funnelStages.map((s, i) => (
            <div key={s.label} style={{ marginBottom: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, marginBottom: 3 }}>
                <span className="text-muted">{s.label}</span>
                <span className="fw-bold">{s.value}</span>
              </div>
              <div className="progress-bar">
                <div
                  className="progress-fill"
                  style={{
                    width: `${Math.round((s.value / maxFunnel) * 100)}%`,
                    background: i === 4 ? 'var(--gold)' : 'linear-gradient(90deg, var(--cyan), var(--green))'
                  }}
                />
              </div>
            </div>
          ))}
        </div>

        {/* Weekly hires line chart */}
        <div className="card">
          <div className="card-title">Team Hires Per Week</div>
          <div className="chart-wrap" style={{ height: 220 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={weeklyTotals}>
                <CartesianGrid stroke="#2A3048" strokeDasharray="3 3" />
                <XAxis dataKey="week" tick={{ fill: '#8892A4', fontSize: 10 }} />
                <YAxis tick={{ fill: '#8892A4', fontSize: 10 }} />
                <Tooltip contentStyle={C.tooltip} />
                <Line type="monotone" dataKey="hires" stroke="#00E5FF" strokeWidth={2} dot={{ fill: '#00E5FF', r: 4 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  )
}
