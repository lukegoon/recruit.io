import { useMemo } from 'react'
import {
  getActiveRecruiters, getSkillTrack, getTrendIndicator,
  getHireHistory, computeBadges, REGISTRY, WEEKS
} from '../data/loader'
import { Sparkline } from './Sparkline'

const TIPS = {
  ngfRate: 'Work on qualifying leads faster in the first 30 seconds',
  huRate: 'Refine your opener — the first 10 seconds make or break the call',
  hires: 'Focus on hitting daily dial minimums consistently',
  hireRate: 'Sharpen your close language and urgency cues',
  sph: 'Block uninterrupted calling time on your calendar',
  confRate: 'Follow up same-day after every scheduled appointment',
}

export default function ProfileModal({ name, onClose }) {
  const all = useMemo(() => getActiveRecruiters([0, 1, 2, 3, 4, 5]), [])
  const r = all.find(x => x.name === name)
  const raw = REGISTRY.find(x => x.name === name)
  if (!r || !raw) return null

  const badges = computeBadges(name, all)
  const track = getSkillTrack(r, all)
  const trend = getTrendIndicator(name)
  const initials = name.split(' ').map(p => p[0]).join('').slice(0, 2)
  const hist = getHireHistory(name).map(v => v ?? 0)
  const bestVal = Math.max(...hist)
  const bestWeek = WEEKS[hist.indexOf(bestVal)]

  const metricList = [
    { k: 'hires', l: 'Hires', hi: true },
    { k: 'hireRate', l: 'Hire Rate', hi: true },
    { k: 'sph', l: 'Success/Hr', hi: true },
    { k: 'confRate', l: 'Confirm Rate', hi: true },
    { k: 'ngfRate', l: 'NGF Rate', hi: false },
    { k: 'huRate', l: 'HU Rate', hi: false },
  ]
  const scores = metricList.map(m => {
    const vals = [...all].map(x => x[m.k]).sort((a, b) => m.hi ? b - a : a - b)
    return { ...m, rank: vals.indexOf(r[m.k]) }
  })
  const strength = [...scores].sort((a, b) => a.rank - b.rank)[0]
  const opp = [...scores].sort((a, b) => b.rank - a.rank)[0]

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <button className="modal-close" onClick={onClose}>✕</button>

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 18 }}>
          <div className="avatar" style={{ width: 52, height: 52, fontSize: 18 }}>{initials}</div>
          <div>
            <div style={{ fontSize: 20, fontWeight: 700 }}>{name}</div>
            <div style={{ color: track.color, fontSize: 12, fontWeight: 600 }}>{track.icon} {track.name}</div>
            <div style={{ color: trend.color, fontSize: 11 }}>{trend.label}</div>
          </div>
          <div style={{ marginLeft: 'auto', display: 'flex', flexWrap: 'wrap', gap: 4, maxWidth: 140, justifyContent: 'flex-end' }}>
            {badges.map((b, i) => <span key={i} title={b.label} style={{ fontSize: 20 }}>{b.emoji}</span>)}
          </div>
        </div>

        {/* KPIs */}
        <div className="kpi-grid mb-16" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(110px,1fr))' }}>
          <div className="kpi"><div className="kpi-label">Total Hires</div><div className="kpi-value">{r.hires}</div></div>
          <div className="kpi"><div className="kpi-label">Total Calls</div><div className="kpi-value" style={{ fontSize: 20 }}>{r.calls.toLocaleString()}</div></div>
          <div className="kpi"><div className="kpi-label">Hire Rate</div><div className="kpi-value">{r.hireRate}%</div></div>
          <div className="kpi"><div className="kpi-label">Best Week</div><div className="kpi-value" style={{ fontSize: 20 }}>{bestVal}</div><div className="kpi-sub">{bestWeek}</div></div>
          <div className="kpi"><div className="kpi-label">Confirm Rate</div><div className="kpi-value">{r.confRate}%</div></div>
        </div>

        {/* Sparkline */}
        <div style={{ marginBottom: 16 }}>
          <div className="card-title">6-Week Hire Trend</div>
          <Sparkline data={hist} />
          <div style={{ display: 'flex', gap: 4, marginTop: 4 }}>
            {WEEKS.map((w, i) => (
              <span key={w} style={{ fontSize: 9, color: 'var(--muted)', flex: 1, textAlign: 'center' }}>{w.replace(' ', '\n')}</span>
            ))}
          </div>
        </div>

        {/* Coaching Card */}
        <div style={{ background: 'var(--bg3)', borderRadius: 8, padding: '12px 14px', marginBottom: 16, borderLeft: `3px solid ${track.color}` }}>
          <div style={{ fontSize: 10, fontWeight: 600, color: 'var(--muted)', textTransform: 'uppercase', marginBottom: 8 }}>Coaching Card</div>
          <div style={{ fontSize: 12, marginBottom: 4 }}><span className="text-green">⬆ Strength:</span> {strength?.l}</div>
          <div style={{ fontSize: 12, marginBottom: 8 }}><span className="text-orange">⬇ Opportunity:</span> {opp?.l}</div>
          <div style={{ fontSize: 12, color: 'var(--muted)' }}>💡 {TIPS[opp?.k] || 'Keep pushing — consistency is your edge'}</div>
        </div>

        {/* Weekly breakdown */}
        <div className="card-title">Weekly Breakdown</div>
        <div className="table-wrap">
          <table style={{ fontSize: 12 }}>
            <thead>
              <tr><th>Week</th><th>Hires</th><th>Calls</th><th>Contacts</th><th>Scheduled</th><th>Success %</th><th>Talk %</th></tr>
            </thead>
            <tbody>
              {raw.weeks.map((w, i) => {
                if (!w || w.hires === null) {
                  return <tr key={i}><td>{WEEKS[i]}</td><td colSpan={6} className="text-muted">No data</td></tr>
                }
                return (
                  <tr key={i} style={{ background: w.hires === bestVal ? 'rgba(255,215,0,0.06)' : undefined }}>
                    <td>{WEEKS[i]}</td>
                    <td style={{ fontWeight: 700, color: w.hires === bestVal ? 'var(--gold)' : 'var(--text)' }}>{w.hires}</td>
                    <td>{w.calls?.toLocaleString()}</td>
                    <td>{w.contacts?.toLocaleString()}</td>
                    <td>{w.sch}</td>
                    <td>{w.sp?.toFixed(1)}%</td>
                    <td>{w.talkp?.toFixed(1)}%</td>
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
