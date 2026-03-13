import { useState, useMemo } from 'react'
import { getActiveRecruiters, getHireHistory, REGISTRY, WEEKS } from '../data/loader'
import { Sparkline } from '../components/Sparkline'

const TABS = [
  { id: 'hires', label: 'Total Hires' },
  { id: 'hireRate', label: 'Hire Rate %' },
  { id: 'sph', label: 'Success/Hr' },
  { id: 'callsPerHire', label: 'Calls/Hire ↓' },
  { id: 'confRate', label: 'Confirm Rate' },
  { id: 'improved', label: 'Most Improved' },
]

function WoWDelta({ name }) {
  const hist = getHireHistory(name)
  const last = hist[5] ?? 0
  const prev = hist[4] ?? 0
  if (prev === 0) return <span className="text-muted">—</span>
  const d = last - prev
  if (d > 0) return <span className="delta-up">▲{d}</span>
  if (d < 0) return <span className="delta-dn">▼{Math.abs(d)}</span>
  return <span className="text-muted">—</span>
}

export default function Leaderboard({ weekIdxs, onOpenProfile }) {
  const [tab, setTab] = useState('hires')
  const all = useMemo(() => getActiveRecruiters(weekIdxs), [weekIdxs])

  const sorted = useMemo(() => {
    if (tab === 'callsPerHire') return [...all].filter(r => r.hires > 0).sort((a, b) => a.callsPerHire - b.callsPerHire)
    if (tab === 'improved') {
      return REGISTRY
        .filter(r => r.weeks.some(w => w?.hires != null))
        .map(r => {
          const h = r.weeks.map(w => w?.hires || 0)
          const f = h.slice(0, 3).reduce((a, b) => a + b, 0)
          const l = h.slice(3).reduce((a, b) => a + b, 0)
          const pct = f > 0 ? +((l - f) / f * 100).toFixed(1) : 0
          const tot = h.reduce((a, b) => a + b, 0)
          return { name: r.name, improved: pct, hires: tot, hireRate: 0, sph: 0, callsPerHire: 0, confRate: 0 }
        })
        .filter(r => r.hires > 0)
        .sort((a, b) => b.improved - a.improved)
    }
    return [...all].sort((a, b) => b[tab] - a[tab])
  }, [all, tab])

  const medals = ['🥇', '🥈', '🥉']

  function getValue(r) {
    if (tab === 'improved') return `${r.improved > 0 ? '+' : ''}${r.improved}%`
    if (tab === 'hireRate' || tab === 'confRate') return `${r[tab]}%`
    return r[tab]
  }

  return (
    <div>
      <div className="section-title">Leaderboard</div>
      <div className="tab-row">
        {TABS.map(t => (
          <button key={t.id} className={`tab ${tab === t.id ? 'active' : ''}`} onClick={() => setTab(t.id)}>
            {t.label}
          </button>
        ))}
      </div>

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Recruiter</th>
                <th>{TABS.find(t => t.id === tab)?.label}</th>
                <th>WoW</th>
                <th>6-Wk Trend</th>
                <th>Total Hires</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((r, i) => {
                const totalHires = REGISTRY.find(x => x.n === r.name)?.weeks.reduce((s, w) => s + (w?.hires || 0), 0)
                  ?? r.hires
                return (
                  <tr key={r.name}>
                    <td className={i < 3 ? `rank-${i + 1}` : ''} style={{ fontWeight: 700 }}>
                      {i < 3 ? medals[i] : i + 1}
                    </td>
                    <td className="name-link" onClick={() => onOpenProfile(r.name)}>{r.name}</td>
                    <td className="fw-bold">{getValue(r)}</td>
                    <td><WoWDelta name={r.name} /></td>
                    <td><Sparkline data={getHireHistory(r.name).map(v => v ?? 0)} /></td>
                    <td className="text-muted">{totalHires}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
