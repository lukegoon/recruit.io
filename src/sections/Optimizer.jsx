import { useState, useMemo } from 'react'
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis,
  Tooltip, ResponsiveContainer, CartesianGrid, Legend, Cell
} from 'recharts'
import {
  getActiveRecruiters, getHireHistory, getWeeklyTeamTotals,
  REGISTRY, WEEKS
} from '../data/loader'

const TT = {
  backgroundColor: '#13161D',
  border: '1px solid #2A3048',
  borderRadius: 6,
  fontSize: 11,
  color: '#F0F4FF',
}

const METRICS = [
  { key: 'hires',          label: 'Hires',          hi: true,  fmt: v => v,         color: '#FFD700' },
  { key: 'hireRate',       label: 'Hire Rate %',     hi: true,  fmt: v => `${v}%`,   color: '#00E5FF' },
  { key: 'sph',            label: 'Success/Hr',      hi: true,  fmt: v => v,         color: '#B388FF' },
  { key: 'confRate',       label: 'Confirm %',       hi: true,  fmt: v => `${v}%`,   color: '#00E676' },
  { key: 'callsPerHire',   label: 'Calls/Hire',      hi: false, fmt: v => v,         color: '#64B5F6' },
  { key: 'talkHrsPerHire', label: 'TalkHrs/Hire',    hi: false, fmt: v => v,         color: '#80DEEA' },
  { key: 'ngfRate',        label: 'NGF Rate %',      hi: false, fmt: v => `${v}%`,   color: '#FF5252' },
  { key: 'huRate',         label: 'HU Rate %',       hi: false, fmt: v => `${v}%`,   color: '#FF9800' },
]

function rankColor(val, allVals, hiIsGood) {
  const valid = allVals.filter(v => v != null && isFinite(v))
  if (!valid.length) return 'var(--muted)'
  const sorted = [...valid].sort((a, b) => hiIsGood ? b - a : a - b)
  const rank = sorted.indexOf(val) / Math.max(sorted.length - 1, 1)
  if (rank <= 0.25) return '#00E676'
  if (rank <= 0.5)  return '#FFD700'
  if (rank <= 0.75) return '#FF9800'
  return '#FF5252'
}

const TABS = [
  { id: 'funnel',     label: 'Team Funnel' },
  { id: 'waste',      label: 'Waste & Cost' },
  { id: 'efficiency', label: 'Efficiency Scores' },
  { id: 'weekly',     label: 'Weekly Trends' },
  { id: 'matrix',     label: 'Full Matrix' },
]

export default function Optimizer({ weekIdxs, onOpenProfile }) {
  const [tab, setTab] = useState('funnel')
  const [sortKey, setSortKey] = useState('hires')
  const [sortDir, setSortDir] = useState('desc')

  const all = useMemo(() => getActiveRecruiters(weekIdxs), [weekIdxs])

  const sorted = useMemo(() => {
    const m = METRICS.find(x => x.key === sortKey)
    return [...all]
      .filter(r => r.hires > 0 || r.calls > 50)
      .sort((a, b) => {
        const asc = sortDir === 'asc'
        const diff = (a[sortKey] ?? 0) - (b[sortKey] ?? 0)
        return m?.hi ? (asc ? diff : -diff) : (asc ? -diff : diff)
      })
  }, [all, sortKey, sortDir])

  const weeklyTotals = useMemo(() => getWeeklyTeamTotals(), [])

  // ── Team Funnel ──────────────────────────────────────────────────────────────
  const teamFunnel = useMemo(() => {
    const t = all.reduce(
      (acc, r) => ({
        calls:    acc.calls    + r.calls,
        contacts: acc.contacts + r.contacts,
        sch:      acc.sch      + r.sch,
        conf:     acc.conf     + r.conf,
        hires:    acc.hires    + r.hires,
        ngf:      acc.ngf      + r.ngf,
        hu:       acc.hu       + r.hu,
      }),
      { calls: 0, contacts: 0, sch: 0, conf: 0, hires: 0, ngf: 0, hu: 0 }
    )
    return [
      { stage: 'Calls',     value: t.calls,    color: '#B388FF', pct: 100 },
      { stage: 'Contacts',  value: t.contacts, color: '#00E5FF', pct: t.calls    ? +((t.contacts / t.calls)    * 100).toFixed(1) : 0 },
      { stage: 'Scheduled', value: t.sch,      color: '#FFD700', pct: t.contacts ? +((t.sch      / t.contacts) * 100).toFixed(1) : 0 },
      { stage: 'Confirmed', value: t.conf,     color: '#00E676', pct: t.sch      ? +((t.conf     / t.sch)      * 100).toFixed(1) : 0 },
      { stage: 'Hires',     value: t.hires,    color: '#FF6B35', pct: t.conf     ? +((t.hires    / t.conf)     * 100).toFixed(1) : 0 },
    ]
  }, [all])

  // ── Dropout breakdown (between-stage losses) ──────────────────────────────
  const dropouts = useMemo(() => {
    const stages = teamFunnel
    if (stages.length < 2) return []
    return stages.slice(1).map((s, i) => ({
      label: `${stages[i].stage} → ${s.stage}`,
      kept: s.value,
      lost: stages[i].value - s.value,
      convPct: s.pct,
    }))
  }, [teamFunnel])

  // ── Per-recruiter funnel rows ─────────────────────────────────────────────
  const recruiterFunnelData = useMemo(() =>
    sorted
      .filter(r => r.contacts >= 20)
      .map(r => ({
        name: r.name.split(' ')[0],
        fullName: r.name,
        contactRate: r.calls > 0 ? +((r.contacts / r.calls) * 100).toFixed(1) : 0,
        schedRate:   r.contacts > 0 ? +((r.sch      / r.contacts) * 100).toFixed(1) : 0,
        confRate:    r.hireRate,
        hireRate:    r.hireRate,
      })),
  [sorted])

  // ── Waste / cost ──────────────────────────────────────────────────────────
  const wasteData = useMemo(() =>
    sorted
      .filter(r => r.contacts >= 20)
      .map(r => ({
        name: r.name.split(' ')[0],
        fullName: r.name,
        NGF:      r.ngfRate,
        HU:       r.huRate,
        hireRate: r.hireRate,
      })),
  [sorted])

  const efficiencyData = useMemo(() =>
    sorted
      .filter(r => r.hires >= 1)
      .map(r => ({
        name: r.name.split(' ')[0],
        fullName: r.name,
        callsPerHire:   r.callsPerHire,
        talkHrsPerHire: r.talkHrsPerHire,
        hires: r.hires,
      })),
  [sorted])

  // ── Optimization opportunities ────────────────────────────────────────────
  const opportunities = useMemo(() => {
    const opps = []
    const avgNGF  = all.length ? all.reduce((s, r) => s + r.ngfRate,      0) / all.length : 0
    const avgHU   = all.length ? all.reduce((s, r) => s + r.huRate,       0) / all.length : 0
    const avgConf = all.length ? all.reduce((s, r) => s + r.confRate,     0) / all.length : 0
    const avgCPH  = all.length ? all.reduce((s, r) => s + r.callsPerHire, 0) / all.length : 0

    all.filter(r => r.contacts >= 20 || r.hires >= 3).forEach(r => {
      if (r.ngfRate  > avgNGF  * 1.2 && r.contacts > 30)
        opps.push({ name: r.name, type: 'NGF Rate High',       detail: `${r.ngfRate}% vs avg ${avgNGF.toFixed(1)}%`, priority: 'high' })
      if (r.huRate   > avgHU   * 1.2 && r.contacts > 30)
        opps.push({ name: r.name, type: 'High Hang-Up Rate',   detail: `${r.huRate}% vs avg ${avgHU.toFixed(1)}%`,   priority: 'medium' })
      if (r.confRate < avgConf * 0.8  && r.sch >= 10)
        opps.push({ name: r.name, type: 'Low Confirm Rate',    detail: `${r.confRate}% vs avg ${avgConf.toFixed(1)}%`, priority: 'high' })
      if (r.callsPerHire > avgCPH * 1.3 && r.hires > 0)
        opps.push({ name: r.name, type: 'High Calls/Hire',     detail: `${r.callsPerHire} vs avg ${avgCPH.toFixed(0)}`, priority: 'medium' })
      if (r.hireRate > 15 && r.calls < 400 && r.hires >= 5)
        opps.push({ name: r.name, type: 'Volume Unlock',       detail: `${r.hireRate}% hire rate — increase dials for big gains`, priority: 'high' })
    })

    return opps
      .sort((a, b) => (b.priority === 'high' ? 1 : 0) - (a.priority === 'high' ? 1 : 0))
      .slice(0, 10)
  }, [all])

  // ── Composite efficiency score ─────────────────────────────────────────────
  const scoredRecruiters = useMemo(() =>
    sorted
      .filter(r => r.hires >= 1)
      .map(r => ({
        name:     r.name.split(' ')[0],
        fullName: r.name,
        score: +(
          r.hireRate  * 0.35 +
          r.sph       * 6    +
          r.confRate  * 0.25 -
          r.ngfRate   * 0.25 -
          r.huRate    * 0.15
        ).toFixed(1),
        hireRate:  r.hireRate,
        sph:       r.sph,
        confRate:  r.confRate,
        ngfRate:   r.ngfRate,
      }))
      .sort((a, b) => b.score - a.score),
  [sorted])

  // ── Per-recruiter weekly hires trend ──────────────────────────────────────
  const weeklyHireLines = useMemo(() => {
    const top5 = [...all]
      .sort((a, b) => b.hires - a.hires)
      .slice(0, 5)
      .map(r => r.name)

    return WEEKS.map((week, wi) => {
      const row = { week }
      top5.forEach(name => {
        const rec = REGISTRY.find(r => r.name === name)
        row[name.split(' ')[0]] = rec?.weeks[wi]?.hires ?? 0
      })
      return row
    })
  }, [all])

  const top5Names = useMemo(() =>
    [...all].sort((a, b) => b.hires - a.hires).slice(0, 5).map(r => r.name.split(' ')[0]),
  [all])

  const LINE_COLORS = ['#FFD700', '#00E5FF', '#00E676', '#B388FF', '#FF6B35']

  // ── Metric column values (for color ranking) ──────────────────────────────
  const metricVals = key => all.map(r => r[key])

  const handleSort = key => {
    if (sortKey === key) setSortDir(d => d === 'desc' ? 'asc' : 'desc')
    else { setSortKey(key); setSortDir('desc') }
  }

  return (
    <div>
      <div className="section-title">Optimization Hub</div>

      {/* Sub-navigation */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 20, flexWrap: 'wrap' }}>
        {TABS.map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            style={{
              padding: '6px 14px',
              borderRadius: 6,
              fontSize: 11,
              fontWeight: 600,
              background: tab === t.id ? 'var(--cyan)' : 'var(--bg3)',
              color: tab === t.id ? '#000' : 'var(--text)',
              border: tab === t.id ? 'none' : '1px solid var(--border)',
              cursor: 'pointer',
              letterSpacing: '0.3px',
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* ═══════════════════════════════════════════════════════════════════════
          TEAM FUNNEL
      ══════════════════════════════════════════════════════════════════════════ */}
      {tab === 'funnel' && (
        <div>
          {/* Funnel KPIs */}
          <div className="kpi-grid mb-20" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(130px,1fr))' }}>
            {teamFunnel.map(f => (
              <div key={f.stage} className="kpi" style={{ borderColor: f.color }}>
                <div className="kpi-label">{f.stage}</div>
                <div className="kpi-value" style={{ color: f.color }}>{f.value.toLocaleString()}</div>
                {f.stage !== 'Calls' && (
                  <div className="kpi-sub">{f.pct}% of prev stage</div>
                )}
              </div>
            ))}
          </div>

          {/* Funnel bar (horizontal) */}
          <div className="card mb-16">
            <div className="card-title">Pipeline Funnel — Volume at Each Stage</div>
            <div className="chart-wrap" style={{ height: 240 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={teamFunnel} layout="vertical" margin={{ left: 70, right: 50 }}>
                  <CartesianGrid stroke="#2A3048" strokeDasharray="3 3" horizontal={false} />
                  <XAxis type="number" tick={{ fill: '#8892A4', fontSize: 10 }} tickFormatter={v => v.toLocaleString()} />
                  <YAxis type="category" dataKey="stage" tick={{ fill: '#8892A4', fontSize: 11 }} />
                  <Tooltip
                    contentStyle={TT}
                    formatter={(v, n, p) => {
                      const f = teamFunnel.find(x => x.stage === p.payload.stage)
                      return [v.toLocaleString() + (f?.stage !== 'Calls' ? ` (${f?.pct}% conv.)` : ''), 'Count']
                    }}
                  />
                  <Bar dataKey="value" radius={[0, 5, 5, 0]} label={{ position: 'right', fill: '#8892A4', fontSize: 10, formatter: v => v.toLocaleString() }}>
                    {teamFunnel.map((f, i) => <Cell key={i} fill={f.color} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Dropout grid */}
          <div className="card mb-16">
            <div className="card-title">Stage-to-Stage Dropout</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: 10 }}>
              {dropouts.map((d, i) => (
                <div key={i} style={{ background: 'var(--bg3)', borderRadius: 8, padding: '12px 14px' }}>
                  <div style={{ fontSize: 10, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 6 }}>{d.label}</div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                    <span style={{ color: '#00E676', fontWeight: 700 }}>{d.kept.toLocaleString()} kept</span>
                    <span style={{ color: '#FF5252', fontWeight: 700 }}>{d.lost.toLocaleString()} lost</span>
                  </div>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${d.convPct}%`, background: i === 0 ? '#00E5FF' : i === 1 ? '#FFD700' : i === 2 ? '#00E676' : '#FF6B35' }} />
                  </div>
                  <div style={{ fontSize: 10, color: 'var(--muted)', marginTop: 4 }}>{d.convPct}% conversion</div>
                </div>
              ))}
            </div>
          </div>

          {/* Contact & Hire Rate chart */}
          <div className="grid-2">
            <div className="card">
              <div className="card-title">Contact Rate by Recruiter</div>
              <div style={{ fontSize: 10, color: 'var(--muted)', marginBottom: 8 }}>Contacts ÷ Calls — min 50 calls shown</div>
              <div className="chart-wrap" style={{ height: 200 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={sorted
                      .filter(r => r.calls >= 50)
                      .map(r => ({
                        name: r.name.split(' ')[0],
                        contactRate: r.calls > 0 ? +((r.contacts / r.calls) * 100).toFixed(1) : 0,
                      }))}
                  >
                    <CartesianGrid stroke="#2A3048" strokeDasharray="3 3" />
                    <XAxis dataKey="name" tick={{ fill: '#8892A4', fontSize: 9 }} interval={0} angle={-35} textAnchor="end" height={50} />
                    <YAxis tick={{ fill: '#8892A4', fontSize: 10 }} unit="%" />
                    <Tooltip contentStyle={TT} formatter={v => [`${v}%`, 'Contact Rate']} />
                    <Bar dataKey="contactRate" radius={[3, 3, 0, 0]}>
                      {sorted.filter(r => r.calls >= 50).map((r, i) => {
                        const vals = sorted.filter(x => x.calls >= 50).map(x => x.calls > 0 ? (x.contacts / x.calls) * 100 : 0)
                        return <Cell key={i} fill={rankColor(r.calls > 0 ? (r.contacts / r.calls) * 100 : 0, vals, true)} />
                      })}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="card">
              <div className="card-title">Hire Rate by Recruiter</div>
              <div style={{ fontSize: 10, color: 'var(--muted)', marginBottom: 8 }}>Hires ÷ Contacts — min 20 contacts shown</div>
              <div className="chart-wrap" style={{ height: 200 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={sorted.filter(r => r.contacts >= 20).map(r => ({ name: r.name.split(' ')[0], hireRate: r.hireRate }))}>
                    <CartesianGrid stroke="#2A3048" strokeDasharray="3 3" />
                    <XAxis dataKey="name" tick={{ fill: '#8892A4', fontSize: 9 }} interval={0} angle={-35} textAnchor="end" height={50} />
                    <YAxis tick={{ fill: '#8892A4', fontSize: 10 }} unit="%" />
                    <Tooltip contentStyle={TT} formatter={v => [`${v}%`, 'Hire Rate']} />
                    <Bar dataKey="hireRate" radius={[3, 3, 0, 0]}>
                      {sorted.filter(r => r.contacts >= 20).map((r, i) => {
                        const vals = sorted.filter(x => x.contacts >= 20).map(x => x.hireRate)
                        return <Cell key={i} fill={rankColor(r.hireRate, vals, true)} />
                      })}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════════════
          WASTE & COST
      ══════════════════════════════════════════════════════════════════════════ */}
      {tab === 'waste' && (
        <div>
          {/* NGF vs HU */}
          <div className="card mb-16" style={{ borderColor: 'rgba(255,82,82,0.3)' }}>
            <div className="card-title">NGF Rate vs Hang-Up Rate by Recruiter</div>
            <div style={{ fontSize: 11, color: 'var(--muted)', marginBottom: 10 }}>
              Where contacts are lost before scheduling. Lower = better. Min 20 contacts.
            </div>
            <div className="chart-wrap" style={{ height: 250 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={wasteData}>
                  <CartesianGrid stroke="#2A3048" strokeDasharray="3 3" />
                  <XAxis dataKey="name" tick={{ fill: '#8892A4', fontSize: 9 }} interval={0} angle={-35} textAnchor="end" height={50} />
                  <YAxis tick={{ fill: '#8892A4', fontSize: 10 }} unit="%" />
                  <Tooltip contentStyle={TT} formatter={v => [`${v}%`]} />
                  <Legend wrapperStyle={{ fontSize: 11, color: '#8892A4' }} />
                  <Bar dataKey="NGF" fill="rgba(255,82,82,0.75)"  radius={[3, 3, 0, 0]} name="NGF Rate %" />
                  <Bar dataKey="HU"  fill="rgba(255,152,0,0.75)" radius={[3, 3, 0, 0]} name="HU Rate %" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Calls/Hire + TalkHrs/Hire */}
          <div className="card mb-16">
            <div className="card-title">Effort per Hire — Calls & Talk Hours</div>
            <div style={{ fontSize: 11, color: 'var(--muted)', marginBottom: 10 }}>
              Lower = more efficient. Only recruiters with ≥1 hire shown.
            </div>
            <div className="chart-wrap" style={{ height: 240 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={efficiencyData}>
                  <CartesianGrid stroke="#2A3048" strokeDasharray="3 3" />
                  <XAxis dataKey="name" tick={{ fill: '#8892A4', fontSize: 9 }} interval={0} angle={-35} textAnchor="end" height={50} />
                  <YAxis yAxisId="left"  tick={{ fill: '#8892A4', fontSize: 10 }} label={{ value: 'Calls/Hire', angle: -90, position: 'insideLeft', fill: '#8892A4', fontSize: 9 }} />
                  <YAxis yAxisId="right" orientation="right" tick={{ fill: '#8892A4', fontSize: 10 }} label={{ value: 'Talk Hrs/Hire', angle: 90, position: 'insideRight', fill: '#8892A4', fontSize: 9 }} />
                  <Tooltip contentStyle={TT} />
                  <Legend wrapperStyle={{ fontSize: 11, color: '#8892A4' }} />
                  <Bar yAxisId="left"  dataKey="callsPerHire"   fill="rgba(100,181,246,0.75)" radius={[3,3,0,0]} name="Calls/Hire" />
                  <Bar yAxisId="right" dataKey="talkHrsPerHire" fill="rgba(179,136,255,0.75)" radius={[3,3,0,0]} name="Talk Hrs/Hire" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Improvement opportunities */}
          <div className="card">
            <div className="card-title">Targeted Optimization Opportunities</div>
            {opportunities.length === 0 ? (
              <div style={{ color: 'var(--muted)', fontSize: 12 }}>No significant gaps detected — team is well-optimized.</div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(255px,1fr))', gap: 10 }}>
                {opportunities.map((o, i) => (
                  <div
                    key={i}
                    style={{
                      background: 'var(--bg3)',
                      borderRadius: 8,
                      padding: '10px 12px',
                      borderLeft: `3px solid ${o.priority === 'high' ? '#FF5252' : '#FF9800'}`,
                      cursor: 'pointer',
                    }}
                    onClick={() => onOpenProfile(o.name)}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                      <span style={{ fontWeight: 700, color: 'var(--cyan)', fontSize: 12 }}>{o.name.split(' ')[0]}</span>
                      <span style={{
                        fontSize: 9, padding: '2px 6px', borderRadius: 4,
                        background: o.priority === 'high' ? 'rgba(255,82,82,0.2)' : 'rgba(255,152,0,0.2)',
                        color: o.priority === 'high' ? '#FF5252' : '#FF9800',
                        fontWeight: 700, textTransform: 'uppercase',
                      }}>
                        {o.priority}
                      </span>
                    </div>
                    <div style={{ fontWeight: 600, fontSize: 11, marginBottom: 2 }}>{o.type}</div>
                    <div style={{ fontSize: 11, color: 'var(--muted)' }}>{o.detail}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════════════
          EFFICIENCY SCORES
      ══════════════════════════════════════════════════════════════════════════ */}
      {tab === 'efficiency' && (
        <div>
          {/* Score methodology note */}
          <div className="card mb-16" style={{ borderColor: 'var(--cyan)' }}>
            <div style={{ fontSize: 11, color: 'var(--muted)', lineHeight: 1.6 }}>
              <strong style={{ color: 'var(--cyan)' }}>Optimization Score</strong> =
              Hire Rate × 0.35 + Success/Hr × 6 + Confirm Rate × 0.25 − NGF Rate × 0.25 − HU Rate × 0.15.
              Rewards conversion quality, scheduling throughput, and confirmation follow-through.
              Penalizes wasted contacts and hang-ups.
            </div>
          </div>

          {/* Leaderboard */}
          <div className="card mb-16">
            <div className="card-title">Optimization Score Leaderboard</div>
            <div className="chart-wrap" style={{ height: Math.max(200, scoredRecruiters.length * 28 + 60) }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={scoredRecruiters} layout="vertical" margin={{ left: 80, right: 60 }}>
                  <CartesianGrid stroke="#2A3048" strokeDasharray="3 3" horizontal={false} />
                  <XAxis type="number" tick={{ fill: '#8892A4', fontSize: 10 }} />
                  <YAxis
                    type="category"
                    dataKey="name"
                    tick={{ fill: '#8892A4', fontSize: 11 }}
                    width={75}
                  />
                  <Tooltip contentStyle={TT} formatter={v => [v, 'Score']} />
                  <Bar
                    dataKey="score"
                    radius={[0, 5, 5, 0]}
                    label={{ position: 'right', fill: '#8892A4', fontSize: 10 }}
                  >
                    {scoredRecruiters.map((d, i) => (
                      <Cell
                        key={i}
                        fill={
                          i === 0 ? '#FFD700' :
                          i < 3   ? '#00E5FF' :
                          i < Math.ceil(scoredRecruiters.length * 0.5) ? '#00E676' :
                          '#8892A4'
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid-2">
            {/* Hire Rate vs SPH */}
            <div className="card">
              <div className="card-title">Hire Rate vs Success/Hr</div>
              <div className="chart-wrap" style={{ height: 200 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={sorted.filter(r => r.hires >= 1).map(r => ({ name: r.name.split(' ')[0], hireRate: r.hireRate, sph: r.sph }))}>
                    <CartesianGrid stroke="#2A3048" strokeDasharray="3 3" />
                    <XAxis dataKey="name" tick={{ fill: '#8892A4', fontSize: 9 }} interval={0} angle={-35} textAnchor="end" height={50} />
                    <YAxis tick={{ fill: '#8892A4', fontSize: 10 }} />
                    <Tooltip contentStyle={TT} />
                    <Legend wrapperStyle={{ fontSize: 11, color: '#8892A4' }} />
                    <Bar dataKey="hireRate" fill="rgba(0,229,255,0.7)"  radius={[3,3,0,0]} name="Hire Rate %" />
                    <Bar dataKey="sph"      fill="rgba(179,136,255,0.7)" radius={[3,3,0,0]} name="Success/Hr" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Confirm Rate (color-coded) */}
            <div className="card">
              <div className="card-title">Confirm Rate (min 5 scheduled)</div>
              <div className="chart-wrap" style={{ height: 200 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={sorted.filter(r => r.sch >= 5).map(r => ({ name: r.name.split(' ')[0], confRate: r.confRate, fullName: r.name }))}>
                    <CartesianGrid stroke="#2A3048" strokeDasharray="3 3" />
                    <XAxis dataKey="name" tick={{ fill: '#8892A4', fontSize: 9 }} interval={0} angle={-35} textAnchor="end" height={50} />
                    <YAxis tick={{ fill: '#8892A4', fontSize: 10 }} unit="%" />
                    <Tooltip contentStyle={TT} formatter={v => [`${v}%`, 'Confirm Rate']} />
                    <Bar dataKey="confRate" radius={[3,3,0,0]}>
                      {sorted.filter(r => r.sch >= 5).map((r, i) => {
                        const vals = sorted.filter(x => x.sch >= 5).map(x => x.confRate)
                        return <Cell key={i} fill={rankColor(r.confRate, vals, true)} />
                      })}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════════════
          WEEKLY TRENDS
      ══════════════════════════════════════════════════════════════════════════ */}
      {tab === 'weekly' && (
        <div>
          {/* Team calls/contacts/hires stacked */}
          <div className="card mb-16">
            <div className="card-title">Team Volume by Week</div>
            <div className="chart-wrap" style={{ height: 220 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyTotals}>
                  <CartesianGrid stroke="#2A3048" strokeDasharray="3 3" />
                  <XAxis dataKey="week" tick={{ fill: '#8892A4', fontSize: 10 }} />
                  <YAxis tick={{ fill: '#8892A4', fontSize: 10 }} />
                  <Tooltip contentStyle={TT} />
                  <Legend wrapperStyle={{ fontSize: 11, color: '#8892A4' }} />
                  <Bar dataKey="calls"    fill="rgba(179,136,255,0.5)" radius={[3,3,0,0]} name="Calls" />
                  <Bar dataKey="contacts" fill="rgba(0,229,255,0.6)"   radius={[3,3,0,0]} name="Contacts" />
                  <Bar dataKey="hires"    fill="rgba(255,215,0,0.85)"  radius={[3,3,0,0]} name="Hires" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Avg Success % trend */}
          <div className="card mb-16">
            <div className="card-title">Team Avg Success % — Weekly Trend</div>
            <div className="chart-wrap" style={{ height: 180 }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={weeklyTotals}>
                  <CartesianGrid stroke="#2A3048" strokeDasharray="3 3" />
                  <XAxis dataKey="week" tick={{ fill: '#8892A4', fontSize: 10 }} />
                  <YAxis tick={{ fill: '#8892A4', fontSize: 10 }} unit="%" />
                  <Tooltip contentStyle={TT} formatter={v => [`${v}%`, 'Avg Success %']} />
                  <Line type="monotone" dataKey="avgSP" stroke="#FF6B35" strokeWidth={2} dot={{ fill: '#FF6B35', r: 4 }} name="Avg Success %" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Top 5 weekly hires line chart */}
          <div className="card mb-16">
            <div className="card-title">Top 5 Recruiters — Weekly Hire Trend</div>
            <div className="chart-wrap" style={{ height: 220 }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={weeklyHireLines}>
                  <CartesianGrid stroke="#2A3048" strokeDasharray="3 3" />
                  <XAxis dataKey="week" tick={{ fill: '#8892A4', fontSize: 10 }} />
                  <YAxis tick={{ fill: '#8892A4', fontSize: 10 }} />
                  <Tooltip contentStyle={TT} />
                  <Legend wrapperStyle={{ fontSize: 11, color: '#8892A4' }} />
                  {top5Names.map((name, i) => (
                    <Line
                      key={name}
                      type="monotone"
                      dataKey={name}
                      stroke={LINE_COLORS[i]}
                      strokeWidth={2}
                      dot={{ fill: LINE_COLORS[i], r: 3 }}
                    />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Weekly consistency: who is most stable */}
          <div className="card">
            <div className="card-title">Weekly Consistency (σ of hires — lower = steadier)</div>
            <div className="chart-wrap" style={{ height: 200 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={[...all]
                    .filter(r => r.hires >= 3)
                    .map(r => {
                      const h = getHireHistory(r.name).map(v => v ?? 0)
                      const active = h.filter(x => x > 0)
                      const mean = active.length ? active.reduce((a, b) => a + b, 0) / active.length : 0
                      const std = active.length > 1
                        ? Math.sqrt(active.map(x => (x - mean) ** 2).reduce((a, b) => a + b, 0) / active.length)
                        : 0
                      return { name: r.name.split(' ')[0], sigma: +std.toFixed(1), hires: r.hires }
                    })
                    .sort((a, b) => a.sigma - b.sigma)}
                >
                  <CartesianGrid stroke="#2A3048" strokeDasharray="3 3" />
                  <XAxis dataKey="name" tick={{ fill: '#8892A4', fontSize: 9 }} interval={0} angle={-35} textAnchor="end" height={50} />
                  <YAxis tick={{ fill: '#8892A4', fontSize: 10 }} />
                  <Tooltip contentStyle={TT} formatter={(v, n) => [v, 'Std Dev σ']} />
                  <Bar dataKey="sigma" radius={[3,3,0,0]}>
                    {[...all]
                      .filter(r => r.hires >= 3)
                      .map(r => {
                        const h = getHireHistory(r.name).map(v => v ?? 0)
                        const active = h.filter(x => x > 0)
                        const mean = active.length ? active.reduce((a, b) => a + b, 0) / active.length : 0
                        return Math.sqrt(active.length > 1 ? active.map(x => (x - mean) ** 2).reduce((a, b) => a + b, 0) / active.length : 0)
                      })
                      .map((sigma, i) => {
                        const allSigmas = all.filter(r => r.hires >= 3).map(r => {
                          const h = getHireHistory(r.name).map(v => v ?? 0)
                          const active = h.filter(x => x > 0)
                          const mean = active.length ? active.reduce((a, b) => a + b, 0) / active.length : 0
                          return Math.sqrt(active.length > 1 ? active.map(x => (x - mean) ** 2).reduce((a, b) => a + b, 0) / active.length : 0)
                        })
                        return <Cell key={i} fill={rankColor(sigma, allSigmas, false)} />
                      })}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════════════
          FULL MATRIX
      ══════════════════════════════════════════════════════════════════════════ */}
      {tab === 'matrix' && (
        <div>
          <div className="card">
            <div className="card-title">Full Metrics Matrix — All Recruiters</div>
            <div style={{ fontSize: 11, color: 'var(--muted)', marginBottom: 10 }}>
              Click column headers to sort.&nbsp;
              <span style={{ color: '#00E676' }}>Green</span> = top 25% &nbsp;
              <span style={{ color: '#FFD700' }}>Gold</span> = top 50% &nbsp;
              <span style={{ color: '#FF9800' }}>Orange</span> = bottom 50% &nbsp;
              <span style={{ color: '#FF5252' }}>Red</span> = bottom 25%
            </div>
            <div className="table-wrap">
              <table style={{ fontSize: 11 }}>
                <thead>
                  <tr>
                    <th style={{ cursor: 'default', textAlign: 'left' }}>Recruiter</th>
                    {METRICS.map(m => (
                      <th
                        key={m.key}
                        style={{ cursor: 'pointer', color: sortKey === m.key ? 'var(--cyan)' : undefined, whiteSpace: 'nowrap' }}
                        onClick={() => handleSort(m.key)}
                      >
                        {m.label} {sortKey === m.key ? (sortDir === 'desc' ? '▼' : '▲') : ''}
                      </th>
                    ))}
                    <th style={{ whiteSpace: 'nowrap' }}>Calls</th>
                    <th style={{ whiteSpace: 'nowrap' }}>Contacts</th>
                    <th style={{ whiteSpace: 'nowrap' }}>Sched.</th>
                    <th style={{ whiteSpace: 'nowrap' }}>Conf.</th>
                    <th style={{ whiteSpace: 'nowrap' }}>Talk %</th>
                  </tr>
                </thead>
                <tbody>
                  {sorted.map(r => (
                    <tr
                      key={r.name}
                      style={{ cursor: 'pointer' }}
                      onClick={() => onOpenProfile(r.name)}
                    >
                      <td style={{ fontWeight: 600, color: 'var(--cyan)', whiteSpace: 'nowrap' }}>{r.name}</td>
                      {METRICS.map(m => (
                        <td
                          key={m.key}
                          style={{ color: rankColor(r[m.key], metricVals(m.key), m.hi), fontWeight: 600 }}
                        >
                          {m.fmt(r[m.key])}
                        </td>
                      ))}
                      <td>{r.calls.toLocaleString()}</td>
                      <td>{r.contacts.toLocaleString()}</td>
                      <td>{r.sch}</td>
                      <td>{r.conf}</td>
                      <td>{r.talkp}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
