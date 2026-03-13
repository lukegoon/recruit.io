import { useState, useMemo } from 'react'
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis,
  Tooltip, ResponsiveContainer, CartesianGrid, Legend
} from 'recharts'
import { REGISTRY, WEEKS, getWeeklyTeamTotals } from '../data/loader'

const TT = { backgroundColor: '#13161D', border: '1px solid #2A3048', borderRadius: 6, fontSize: 11, color: '#F0F4FF' }

export default function Trends() {
  const [selected, setSelected] = useState(REGISTRY.find(r => r.weeks.some(w => w?.hires != null))?.name || '')
  const weeklyTotals = useMemo(() => getWeeklyTeamTotals(), [])

  const eligibleRecruiters = REGISTRY.filter(r => r.weeks.some(w => w?.hires != null))

  const indData = useMemo(() => {
    const r = REGISTRY.find(x => x.name === selected)
    if (!r) return []
    return r.weeks.map((w, i) => ({
      week: WEEKS[i],
      hires: w?.hires ?? 0,
      calls: w?.calls ?? 0,
      contacts: w?.contacts ?? 0,
      sch: w?.sch ?? 0,
    }))
  }, [selected])

  const indStats = useMemo(() => {
    const r = REGISTRY.find(x => x.name === selected)
    if (!r) return null
    const hires = r.weeks.map(w => w?.hires ?? 0)
    const active = hires.filter(h => h > 0)
    const mean = active.length ? active.reduce((a, b) => a + b, 0) / active.length : 0
    const std = active.length > 1
      ? Math.sqrt(active.map(x => (x - mean) ** 2).reduce((a, b) => a + b, 0) / active.length)
      : 0
    return {
      total: hires.reduce((a, b) => a + b, 0),
      best: Math.max(...hires),
      bestWeek: WEEKS[hires.indexOf(Math.max(...hires))],
      avgSP: r.weeks.filter(w => w?.sp).reduce((s, w, _, arr) => s + w.sp / arr.length, 0).toFixed(1),
      consistency: std.toFixed(1),
    }
  }, [selected])

  return (
    <div>
      <div className="section-title">Trend Tracker</div>

      <div className="grid-2 mb-16">
        <div className="card">
          <div className="card-title">Team Total Hires per Week</div>
          <div className="chart-wrap" style={{ height: 200 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={weeklyTotals}>
                <CartesianGrid stroke="#2A3048" strokeDasharray="3 3" />
                <XAxis dataKey="week" tick={{ fill: '#8892A4', fontSize: 10 }} />
                <YAxis tick={{ fill: '#8892A4', fontSize: 10 }} />
                <Tooltip contentStyle={TT} />
                <Line type="monotone" dataKey="hires" stroke="#00E5FF" strokeWidth={2} dot={{ fill: '#00E5FF', r: 4 }} name="Hires" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="card">
          <div className="card-title">Avg Success % per Week</div>
          <div className="chart-wrap" style={{ height: 200 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={weeklyTotals}>
                <CartesianGrid stroke="#2A3048" strokeDasharray="3 3" />
                <XAxis dataKey="week" tick={{ fill: '#8892A4', fontSize: 10 }} />
                <YAxis tick={{ fill: '#8892A4', fontSize: 10 }} />
                <Tooltip contentStyle={TT} />
                <Line type="monotone" dataKey="avgSP" stroke="#FF6B35" strokeWidth={2} dot={{ fill: '#FF6B35', r: 4 }} name="Avg Success %" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="card mb-16">
        <div className="card-title">Calls vs Contacts per Week (Team)</div>
        <div className="chart-wrap" style={{ height: 220 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={weeklyTotals}>
              <CartesianGrid stroke="#2A3048" strokeDasharray="3 3" />
              <XAxis dataKey="week" tick={{ fill: '#8892A4', fontSize: 10 }} />
              <YAxis tick={{ fill: '#8892A4', fontSize: 10 }} />
              <Tooltip contentStyle={TT} />
              <Legend wrapperStyle={{ fontSize: 11, color: '#8892A4' }} />
              <Bar dataKey="calls" fill="rgba(0,229,255,0.6)" radius={[3, 3, 0, 0]} name="Calls" />
              <Bar dataKey="contacts" fill="rgba(255,107,53,0.6)" radius={[3, 3, 0, 0]} name="Contacts" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card">
        <div className="card-title">Individual Recruiter Trend</div>
        <select
          value={selected}
          onChange={e => setSelected(e.target.value)}
          style={{ background: 'var(--bg3)', border: '1px solid var(--border)', color: 'var(--text)', padding: '6px 10px', borderRadius: 6, marginBottom: 14, fontSize: 12, fontFamily: 'var(--font-body)' }}
        >
          {eligibleRecruiters.map(r => <option key={r.name} value={r.name}>{r.name}</option>)}
        </select>

        {indStats && (
          <div className="kpi-grid mb-16" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(110px,1fr))' }}>
            <div className="kpi"><div className="kpi-label">Total Hires</div><div className="kpi-value">{indStats.total}</div></div>
            <div className="kpi"><div className="kpi-label">Best Week</div><div className="kpi-value" style={{ fontSize: 20 }}>{indStats.best}</div><div className="kpi-sub">{indStats.bestWeek}</div></div>
            <div className="kpi"><div className="kpi-label">Avg Success %</div><div className="kpi-value">{indStats.avgSP}%</div></div>
            <div className="kpi"><div className="kpi-label">Consistency σ</div><div className="kpi-value">{indStats.consistency}</div><div className="kpi-sub">Lower = steadier</div></div>
          </div>
        )}

        <div className="chart-wrap" style={{ height: 200 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={indData}>
              <CartesianGrid stroke="#2A3048" strokeDasharray="3 3" />
              <XAxis dataKey="week" tick={{ fill: '#8892A4', fontSize: 10 }} />
              <YAxis tick={{ fill: '#8892A4', fontSize: 10 }} />
              <Tooltip contentStyle={TT} />
              <Bar dataKey="hires" fill="rgba(0,229,255,0.7)" radius={[3, 3, 0, 0]} name="Hires" />
              <Bar dataKey="sch" fill="rgba(255,215,0,0.4)" radius={[3, 3, 0, 0]} name="Scheduled" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
