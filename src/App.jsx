import { useState } from 'react'
import Dashboard from './sections/Dashboard'
import Leaderboard from './sections/Leaderboard'
import Trends from './sections/Trends'
import Optimizer from './sections/Optimizer'
import Learning from './sections/Learning'
import Gamification from './sections/Gamification'
import Profiles from './sections/Profiles'
import ProfileModal from './components/ProfileModal'

const SECTIONS = [
  { id: 'dashboard', label: 'Team Health', icon: '📊' },
  { id: 'leaderboard', label: 'Leaderboard', icon: '🏆' },
  { id: 'trends', label: 'Trends', icon: '📈' },
  { id: 'optimizer', label: 'Optimizer', icon: '💡' },
  { id: 'learning', label: 'Learning', icon: '🎓' },
  { id: 'gamification', label: 'Gamification', icon: '🎮' },
  { id: 'profiles', label: 'Profiles', icon: '👤' },
]

const WEEK_FILTERS = [
  { id: 'all', label: 'All 6 Wks', idxs: [0, 1, 2, 3, 4, 5] },
  { id: '3', label: 'Last 3', idxs: [3, 4, 5] },
  { id: '2', label: 'Last 2', idxs: [4, 5] },
  { id: '1', label: 'This Wk', idxs: [5] },
]

export default function App() {
  const [section, setSection] = useState('dashboard')
  const [weekFilter, setWeekFilter] = useState('all')
  const [profileName, setProfileName] = useState(null)

  const weekIdxs = WEEK_FILTERS.find(w => w.id === weekFilter)?.idxs || [0, 1, 2, 3, 4, 5]

  function renderSection() {
    const props = { weekIdxs, onOpenProfile: setProfileName }
    switch (section) {
      case 'dashboard': return <Dashboard {...props} />
      case 'leaderboard': return <Leaderboard {...props} />
      case 'trends': return <Trends />
      case 'optimizer': return <Optimizer {...props} />
      case 'learning': return <Learning {...props} />
      case 'gamification': return <Gamification onOpenProfile={setProfileName} />
      case 'profiles': return <Profiles {...props} />
      default: return null
    }
  }

  return (
    <div className="hub">
      <nav className="nav">
        <div className="nav-logo">
          ⚡ HYPERHIRED
          <span className="nav-sub">CULTURE HUB</span>
        </div>
        {SECTIONS.map(s => (
          <div
            key={s.id}
            className={`nav-item ${section === s.id ? 'active' : ''}`}
            onClick={() => setSection(s.id)}
          >
            <span className="nav-icon">{s.icon}</span>
            {s.label}
          </div>
        ))}
      </nav>

      <div className="main">
        <header className="header">
          <span className="header-title">HYPERHIRED CULTURE HUB</span>
          <span className="header-sub">Feb 2 – Mar 13, 2025 · 6 Weeks</span>
          <div className="wfilter">
            {WEEK_FILTERS.map(f => (
              <button
                key={f.id}
                className={`wbtn ${weekFilter === f.id ? 'active' : ''}`}
                onClick={() => setWeekFilter(f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>
        </header>
        <div className="main-content">
          {renderSection()}
        </div>
      </div>

      {profileName && (
        <ProfileModal name={profileName} onClose={() => setProfileName(null)} />
      )}
    </div>
  )
}
