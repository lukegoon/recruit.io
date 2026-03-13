import { useMemo } from 'react'
import { getActiveRecruiters, getSkillTrack, getTrendIndicator, getHireHistory, computeBadges } from '../data/loader'
import { Sparkline } from '../components/Sparkline'

export default function Profiles({ weekIdxs, onOpenProfile }) {
  const all = useMemo(() => getActiveRecruiters(weekIdxs), [weekIdxs])
  const sorted = [...all].sort((a, b) => b.hires - a.hires)

  return (
    <div>
      <div className="section-title">Recruiter Profiles</div>
      <div className="profile-grid">
        {sorted.map(r => {
          const initials = r.name.split(' ').map(p => p[0]).join('').slice(0, 2)
          const badges = computeBadges(r.name, all)
          const track = getSkillTrack(r, all)
          const trend = getTrendIndicator(r.name)
          const hist = getHireHistory(r.name).map(v => v ?? 0)
          return (
            <div key={r.name} className="profile-card" onClick={() => onOpenProfile(r.name)}>
              <div className="avatar" style={{ marginBottom: 8 }}>{initials}</div>
              <div style={{ fontWeight: 700, fontSize: 13 }}>{r.name}</div>
              <div style={{ fontSize: 10, color: track.color, fontWeight: 600, margin: '2px 0' }}>{track.icon} {track.name}</div>
              <div style={{ fontSize: 10, color: trend.color, marginBottom: 6 }}>{trend.label}</div>
              <div style={{ marginBottom: 6 }}><Sparkline data={hist} /></div>
              <div className="stat-row"><span className="stat-label">Total Hires</span><span className="stat-val text-gold">{r.hires}</span></div>
              <div className="stat-row"><span className="stat-label">Hire Rate</span><span className="stat-val">{r.hireRate}%</span></div>
              <div className="stat-row"><span className="stat-label">Badges</span><span>{badges.map(b => b.emoji).join(' ') || '—'}</span></div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
