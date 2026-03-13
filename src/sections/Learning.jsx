import { useMemo } from 'react'
import { getActiveRecruiters, getSkillTrack, getHireHistory, REGISTRY, WEEKS } from '../data/loader'

const TRACKS = [
  { icon: '🏅', name: 'Elite Performer', color: '#FFD700', desc: 'Top quartile across key metrics. Focus: coaching others and peer mentoring.', tips: ['Lead informal team huddles to share winning scripts', 'Mentor a Rising Recruiter one-on-one this week', 'Track and share your daily call patterns with the team'] },
  { icon: '🔥', name: 'Dialing Machine', color: '#FF6B35', desc: 'High call volume but lower conversion. Focus: qualifying faster and reducing NGF.', tips: ['Add a 30-second qualification question early in the call', 'Review NGF patterns — are certain lead sources underperforming?', 'Aim to cut dials-per-hire by 10% this week'] },
  { icon: '🎯', name: 'Closer', color: '#00E5FF', desc: 'Great conversion rate but lower volume. Focus: increasing dials and consistency.', tips: ['Block 2 additional calling hours per day', 'Set a daily minimum dial target and track it', 'Your conversion rate is strong — volume is your unlock'] },
  { icon: '⚡', name: 'Speed Burner', color: '#B388FF', desc: 'Efficient but inconsistent week-to-week. Focus: daily habits and steadiness.', tips: ['Track your hires by day of week to find your best days', 'Build a consistent morning call block ritual', 'Avoid large output swings — steady beats feast/famine'] },
  { icon: '🌱', name: 'Rising Recruiter', color: '#00E676', desc: 'Improving trajectory with room to grow. Focus: momentum and consistency.', tips: ['Identify your #1 blocking factor this week', 'Study the call patterns of a Top 3 peer', 'Celebrate weekly milestones — momentum compounds'] },
]

const TIPS = {
  ngfRate: 'Work on qualifying leads faster in the first 30 seconds',
  huRate: 'Refine your opener — the first 10 seconds make or break the call',
  hires: 'Focus on hitting daily dial minimums consistently',
  hireRate: 'Sharpen your close language and urgency cues',
  sph: 'Block uninterrupted calling time on your calendar',
  confRate: 'Follow up same-day after every scheduled appointment',
}

export default function Learning({ weekIdxs, onOpenProfile }) {
  const all = useMemo(() => getActiveRecruiters(weekIdxs), [weekIdxs])
  const sorted = [...all].sort((a, b) => b.hires - a.hires)

  // Week recap
  const latestAll = useMemo(() => getActiveRecruiters([5]), [])
  const prevAll = useMemo(() => getActiveRecruiters([4]), [])
  const bestThisWk = [...latestAll].sort((a, b) => b.hires - a.hires)[0]
  const mostImproved = latestAll
    .map(r => { const p = prevAll.find(x => x.name === r.name); return { name: r.name, gain: p ? r.hires - p.hires : 0 } })
    .sort((a, b) => b.gain - a.gain)[0]
  const needsCheckIn = latestAll
    .map(r => { const p = prevAll.find(x => x.name === r.name); return { name: r.name, drop: p ? p.hires - r.hires : 0 } })
    .sort((a, b) => b.drop - a.drop)[0]
  const weekTot = latestAll.reduce((s, r) => s + r.hires, 0)
  const allWksAvg = REGISTRY.filter(r => r.weeks.some(w => w?.hires != null))
    .reduce((s, r) => s + r.weeks.reduce((a, w) => a + (w?.hires || 0), 0), 0) / 6

  return (
    <div>
      <div className="section-title">Learning Center</div>

      {/* Week Recap */}
      <div className="card mb-20" style={{ borderColor: 'var(--cyan)' }}>
        <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--cyan)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 12 }}>
          Week of {WEEKS[5]} — Team Recap
        </div>
        <div className="grid-2" style={{ gap: 10 }}>
          {[
            { label: 'Best Week', val: bestThisWk ? `${bestThisWk.name.split(' ')[0]} — ${bestThisWk.hires} hires` : '—', color: 'var(--gold)' },
            { label: 'Most Improved', val: mostImproved ? `${mostImproved.name.split(' ')[0]} +${Math.max(0, mostImproved.gain)}` : '—', color: 'var(--green)' },
            { label: 'Needs Check-In', val: needsCheckIn ? `${needsCheckIn.name.split(' ')[0]} -${Math.max(0, needsCheckIn.drop)}` : '—', color: 'var(--orange)' },
            { label: 'Team Total', val: `${weekTot} hires — ${weekTot >= allWksAvg ? '▲ Above avg' : '▼ Below avg'}`, color: weekTot >= allWksAvg ? 'var(--green)' : 'var(--red)' },
          ].map(item => (
            <div key={item.label} style={{ background: 'var(--bg3)', borderRadius: 8, padding: '10px 12px' }}>
              <div style={{ fontSize: 10, color: 'var(--muted)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.5px' }}>{item.label}</div>
              <div style={{ fontWeight: 700, color: item.color, fontSize: 13 }}>{item.val}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Skill Tracks */}
      <div className="section-title" style={{ fontSize: 16, marginBottom: 12 }}>Skill Tracks</div>
      {TRACKS.map(track => {
        const members = sorted.filter(r => getSkillTrack(r, all).name === track.name)
        if (members.length === 0) return null
        return (
          <div key={track.name} className="track-card" style={{ borderLeftColor: track.color }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
              <span style={{ fontSize: 18 }}>{track.icon}</span>
              <span style={{ fontWeight: 700, color: track.color, fontSize: 14 }}>{track.name}</span>
            </div>
            <div style={{ color: 'var(--muted)', fontSize: 11, marginBottom: 8 }}>{track.desc}</div>
            <div style={{ marginBottom: 8 }}>
              {track.tips.map((tip, i) => (
                <div key={i} style={{ fontSize: 11, color: 'var(--text)', margin: '3px 0' }}>• {tip}</div>
              ))}
            </div>
            <div style={{ fontSize: 11, color: 'var(--muted)' }}>
              Members: <span style={{ color: 'var(--text)' }}>{members.map(m => m.name).join(', ')}</span>
            </div>
          </div>
        )
      })}

      {/* Coaching Cards */}
      <div className="section-title" style={{ fontSize: 16, marginTop: 20, marginBottom: 12 }}>Personalized Coaching</div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 12 }}>
        {sorted.map(r => {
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
          const track = getSkillTrack(r, all)
          return (
            <div key={r.name} className="card" style={{ cursor: 'pointer' }} onClick={() => onOpenProfile(r.name)}>
              <div style={{ fontWeight: 700, color: 'var(--cyan)', marginBottom: 4, fontSize: 13 }}>{r.name}</div>
              <div style={{ fontSize: 10, color: track.color, fontWeight: 600, marginBottom: 8 }}>{track.icon} {track.name}</div>
              <div style={{ fontSize: 11, marginBottom: 3 }}><span className="text-green">⬆ Strength:</span> {strength?.l}</div>
              <div style={{ fontSize: 11, marginBottom: 8 }}><span className="text-orange">⬇ Opportunity:</span> {opp?.l}</div>
              <div style={{ fontSize: 11, color: 'var(--muted)', borderTop: '1px solid var(--border)', paddingTop: 8 }}>
                💡 {TIPS[opp?.k] || 'Keep pushing — consistency is your edge'}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
