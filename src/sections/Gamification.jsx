import { useMemo } from 'react'
import { getActiveRecruiters, computeBadges, getHireHistory, REGISTRY, WEEKS } from '../data/loader'

export default function Gamification({ onOpenProfile }) {
  const all = useMemo(() => getActiveRecruiters([0, 1, 2, 3, 4, 5]), [])
  const sorted = [...all].sort((a, b) => b.hires - a.hires)
  const totalHires = all.reduce((s, r) => s + r.hires, 0)
  const milestone = Math.ceil((totalHires + 1) / 50) * 50
  const progress = Math.round(((totalHires % 50) / 50) * 100)

  // Weekly MVPs
  const weeklyMVPs = WEEKS.map((week, wi) => {
    const vals = REGISTRY
      .filter(r => r.weeks[wi]?.hires != null)
      .map(r => ({ name: r.name, hires: r.weeks[wi].hires || 0 }))
      .sort((a, b) => b.hires - a.hires)
    return { week, name: vals[0]?.name || '—', hires: vals[0]?.hires || 0 }
  })

  // Culture feed
  const feed = useMemo(() => {
    const items = []
    const bestMVP = weeklyMVPs.reduce((a, b) => b.hires > a.hires ? b : a)
    items.push({ icon: '🔥', text: `${bestMVP.name.split(' ')[0]} hit ${bestMVP.hires} hires in ${bestMVP.week} — single-week record` })

    sorted.slice(0, 3).forEach(r =>
      items.push({ icon: '🏆', text: `${r.name.split(' ')[0]} finished top 3 with ${r.hires} total hires` })
    )

    REGISTRY.filter(r => r.weeks.some(w => w?.hires != null)).forEach(r => {
      const h = r.weeks.map(w => w?.hires || 0)
      let consec = 0, maxConsec = 0
      for (let i = 1; i < h.length; i++) {
        if (h[i] > h[i - 1]) consec++; else consec = 0
        maxConsec = Math.max(maxConsec, consec)
      }
      if (maxConsec >= 2)
        items.push({ icon: '📈', text: `${r.name.split(' ')[0]} had a ${maxConsec + 1}-week improvement streak` })
      if (h.some(x => x >= 20))
        items.push({ icon: '💯', text: `${r.name.split(' ')[0]} achieved a Perfect Week (20+ hires)` })
    })

    return items.slice(0, 12)
  }, [])

  return (
    <div>
      <div className="section-title">Gamification & Culture</div>

      {/* Team milestone */}
      <div className="kpi mb-20" style={{ borderColor: 'var(--gold)', maxWidth: 340 }}>
        <div className="kpi-label">Team Total Hires (6 Weeks)</div>
        <div className="kpi-value" style={{ color: 'var(--gold)' }}>{totalHires}</div>
        <div className="progress-bar" style={{ marginTop: 8 }}>
          <div className="progress-fill" style={{ width: `${progress}%`, background: 'var(--gold)' }} />
        </div>
        <div className="kpi-sub" style={{ marginTop: 4 }}>Next milestone: {milestone} hires</div>
      </div>

      <div className="grid-2 mb-16">
        {/* Weekly MVPs */}
        <div className="card">
          <div className="card-title">Weekly MVP Timeline</div>
          {weeklyMVPs.map((m, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '8px 0', borderBottom: i < weeklyMVPs.length - 1 ? '1px solid rgba(42,48,72,0.5)' : 'none' }}>
              <span style={{ fontSize: 20 }}>🏅</span>
              <div>
                <div style={{ fontSize: 10, color: 'var(--muted)' }}>{m.week}</div>
                <div style={{ fontWeight: 700, color: 'var(--gold)', cursor: 'pointer' }} onClick={() => onOpenProfile(m.name)}>
                  {m.name}
                </div>
              </div>
              <div style={{ marginLeft: 'auto', fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 700, color: 'var(--cyan)' }}>
                {m.hires}
              </div>
            </div>
          ))}
        </div>

        {/* Culture Feed */}
        <div className="card">
          <div className="card-title">Culture Feed</div>
          {feed.map((f, i) => (
            <div key={i} className="feed-item">
              <span style={{ fontSize: 16, flexShrink: 0 }}>{f.icon}</span>
              <span>{f.text}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Badge Wall */}
      <div className="card">
        <div className="card-title">Badge Wall</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 10 }}>
          {sorted.map(r => {
            const badges = computeBadges(r.name, all)
            if (badges.length === 0) return null
            return (
              <div
                key={r.name}
                style={{ background: 'var(--bg3)', borderRadius: 8, padding: '10px 12px', cursor: 'pointer' }}
                onClick={() => onOpenProfile(r.name)}
              >
                <div style={{ fontWeight: 700, color: 'var(--cyan)', marginBottom: 6, fontSize: 12 }}>{r.name}</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {badges.map((b, i) => (
                    <span key={i} title={b.label} style={{ fontSize: 18 }}>{b.emoji}</span>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
