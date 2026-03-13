// Raw CSV imports - Vite handles these as strings via ?raw
import week1Raw from './Untitled_spreadsheet_-_2_2-2_6.csv?raw'
import week2Raw from './Untitled_spreadsheet_-_2_9-2_13.csv?raw'
import week3Raw from './2_16-2_20_-_2_16-2_20.csv?raw'
import week4Raw from './2_23-2_27_-_2_23-2_27.csv?raw'
import week5Raw from './3_2-3_6_-_3_2-3_6.csv?raw'
import week6Raw from './3_9-3_13_-_3_9-3_13.csv?raw'

export const WEEKS = ['Feb 2', 'Feb 9', 'Feb 16', 'Feb 23', 'Mar 2', 'Mar 9']

const RAW_CSVS = [week1Raw, week2Raw, week3Raw, week4Raw, week5Raw, week6Raw]

function parseTime(str) {
  if (!str) return 0
  const parts = str.split(':').map(Number)
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2]
  if (parts.length === 2) return parts[0] * 60 + parts[1]
  return 0
}

function normalizeHeader(h) {
  return h.trim().toLowerCase().replace(/['"]/g, '')
}

function parseCSV(raw) {
  const lines = raw.trim().split('\n')
  const headers = lines[0].split(',').map(normalizeHeader)

  const find = (...keys) => {
    for (const k of keys) {
      const idx = headers.findIndex(h => h.includes(k.toLowerCase()))
      if (idx !== -1) return idx
    }
    return -1
  }

  const idxMap = {
    name: find('agent name'),
    calls: find('calls'),
    contacts: find('contacts'),
    success: find('success per hour') === -1 ? find('success') : -99,
    sph: find('success per hour'),
    sp: find('success %'),
    talkp: find('talk %'),
    talkTime: find('talk time'),
    hu: find('hu - hung up'),
    noAnswer: find('n - no answer'),
    ngf: find('ngf - not a good fit'),
    sch: find('sch - scheduled'),
    conf: find('conf - eod confirm yes'),
    fu: find('fu - follow up'),
    ars: find('ars - already scheduled'),
    dupe: find('dupe - dupe'),
    eodna: find('eodna - eod confirm no answer'),
    hires: find('hires'),
  }

  // Fix success index collision
  if (idxMap.success === -99) {
    const allSuccessIdxs = headers.reduce((acc, h, i) => {
      if (h.includes('success') && !h.includes('per hour') && !h.includes('%')) acc.push(i)
      return acc
    }, [])
    idxMap.success = allSuccessIdxs[0] ?? -1
  }

  return lines.slice(1).map(line => {
    const cols = line.split(',')
    const name = cols[idxMap.name]?.trim()
    if (!name || name.toLowerCase() === 'total') return null

    const hiresRaw = idxMap.hires >= 0 ? cols[idxMap.hires]?.trim() : ''
    const hires = hiresRaw === '' || hiresRaw === undefined ? null : Number(hiresRaw)

    return {
      name,
      calls: Number(cols[idxMap.calls]) || 0,
      contacts: Number(cols[idxMap.contacts]) || 0,
      success: Number(cols[idxMap.success]) || 0,
      sph: parseFloat(cols[idxMap.sph]) || 0,
      sp: parseFloat(cols[idxMap.sp]) || 0,
      talkp: parseFloat(cols[idxMap.talkp]) || 0,
      talkSec: parseTime(cols[idxMap.talkTime]),
      hu: Number(cols[idxMap.hu]) || 0,
      ngf: Number(cols[idxMap.ngf]) || 0,
      sch: Number(cols[idxMap.sch]) || 0,
      conf: Number(cols[idxMap.conf]) || 0,
      fu: Number(cols[idxMap.fu]) || 0,
      hires,
    }
  }).filter(Boolean)
}

// Build recruiter registry
function buildRegistry() {
  const parsed = RAW_CSVS.map(parseCSV)
  const allNames = new Set()
  parsed.forEach(week => week.forEach(r => allNames.add(r.name)))

  // Only include recruiters who have hires in at least one week
  const registry = []
  for (const name of allNames) {
    const weeks = parsed.map(weekData => weekData.find(r => r.name === name) || null)
    const hasHires = weeks.some(w => w !== null && w.hires !== null)
    if (hasHires) {
      registry.push({ name, weeks })
    }
  }

  // Sort alphabetically
  registry.sort((a, b) => a.name.localeCompare(b.name))
  return registry
}

export const REGISTRY = buildRegistry()

export function aggRecruiter(r, weekIdxs) {
  let hires = 0, calls = 0, contacts = 0, sch = 0, conf = 0
  let hu = 0, ngf = 0, talkSec = 0, sphSum = 0, sphCnt = 0
  let talkpSum = 0, talkpCnt = 0, activeWeeks = 0

  weekIdxs.forEach(i => {
    const w = r.weeks[i]
    if (!w || w.hires === null) return
    hires += w.hires || 0
    calls += w.calls || 0
    contacts += w.contacts || 0
    sch += w.sch || 0
    conf += w.conf || 0
    hu += w.hu || 0
    ngf += w.ngf || 0
    talkSec += w.talkSec || 0
    if (w.sph) { sphSum += w.sph; sphCnt++ }
    if (w.talkp) { talkpSum += w.talkp; talkpCnt++ }
    activeWeeks++
  })

  return {
    name: r.name,
    hires,
    calls,
    contacts,
    sch,
    conf,
    hu,
    ngf,
    talkSec,
    activeWeeks,
    sph: sphCnt ? +(sphSum / sphCnt).toFixed(2) : 0,
    talkp: talkpCnt ? +(talkpSum / talkpCnt).toFixed(1) : 0,
    hireRate: contacts > 0 ? +((hires / contacts) * 100).toFixed(1) : 0,
    callsPerHire: hires > 0 ? +(calls / hires).toFixed(1) : 0,
    talkHrsPerHire: hires > 0 ? +(talkSec / hires / 3600).toFixed(2) : 0,
    confRate: sch > 0 ? +((conf / sch) * 100).toFixed(1) : 0,
    ngfRate: contacts > 0 ? +((ngf / contacts) * 100).toFixed(1) : 0,
    huRate: contacts > 0 ? +((hu / contacts) * 100).toFixed(1) : 0,
  }
}

export function getActiveRecruiters(weekIdxs) {
  return REGISTRY
    .map(r => aggRecruiter(r, weekIdxs))
    .filter(r => r.hires > 0 || r.calls > 0)
}

export function getHireHistory(name) {
  const r = REGISTRY.find(x => x.name === name)
  if (!r) return Array(6).fill(0)
  return r.weeks.map(w => (w?.hires ?? null))
}

export function getWeeklyTeamTotals() {
  return WEEKS.map((label, wi) => ({
    week: label,
    hires: REGISTRY.reduce((s, r) => {
      const w = r.weeks[wi]
      return s + (w?.hires ?? 0)
    }, 0),
    calls: REGISTRY.reduce((s, r) => s + (r.weeks[wi]?.calls || 0), 0),
    contacts: REGISTRY.reduce((s, r) => s + (r.weeks[wi]?.contacts || 0), 0),
    avgSP: (() => {
      const vals = REGISTRY.filter(r => r.weeks[wi]?.hires != null && r.weeks[wi]?.sp)
        .map(r => r.weeks[wi].sp)
      return vals.length ? +(vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1) : 0
    })(),
  }))
}

export function computeBadges(name, allRecruiters) {
  const badges = []
  const all = [...allRecruiters].sort((a, b) => b.hires - a.hires)
  const r = all.find(x => x.name === name)
  if (!r) return badges

  if (all[0]?.name === name) badges.push({ emoji: '🥇', label: 'Top Gun' })

  const hist = getHireHistory(name).map(x => x ?? 0)
  let maxConsec = 0, cur = 0
  for (let i = 1; i < hist.length; i++) {
    if (hist[i] > hist[i - 1]) cur++; else cur = 0
    maxConsec = Math.max(maxConsec, cur)
  }
  if (maxConsec >= 2) badges.push({ emoji: '🔥', label: 'On Fire' })

  const byCalls = [...all].sort((a, b) => b.calls - a.calls)
  if (byCalls[0]?.name === name) badges.push({ emoji: '💎', label: 'Diamond Dialer' })

  const qualified = all.filter(x => x.hires >= 5)
  const byRate = [...qualified].sort((a, b) => b.hireRate - a.hireRate)
  if (byRate[0]?.name === name) badges.push({ emoji: '🎯', label: 'Sharpshooter' })

  const bySph = [...qualified].sort((a, b) => b.sph - a.sph)
  if (bySph[0]?.name === name) badges.push({ emoji: '⚡', label: 'Speed Demon' })

  const byTalk = [...all].sort((a, b) => b.talkSec - a.talkSec)
  if (byTalk[0]?.name === name) badges.push({ emoji: '📞', label: 'Marathon Runner' })

  if (hist.some(x => x >= 20)) badges.push({ emoji: '💯', label: 'Perfect Week' })

  const byConf = [...all.filter(x => x.sch >= 10)].sort((a, b) => b.confRate - a.confRate)
  if (byConf[0]?.name === name) badges.push({ emoji: '🌟', label: 'Confirmation King/Queen' })

  const improvScores = all.map(x => {
    const h = getHireHistory(x.name).map(v => v ?? 0)
    const f = h.slice(0, 3).reduce((a, b) => a + b, 0)
    const l = h.slice(3).reduce((a, b) => a + b, 0)
    return { name: x.name, score: f > 0 ? (l - f) / f : -999 }
  }).sort((a, b) => b.score - a.score)
  if (improvScores[0]?.name === name) badges.push({ emoji: '📈', label: 'Most Improved' })

  return badges
}

export function getSkillTrack(r, all) {
  const sorted = {
    hires: [...all].sort((a, b) => b.hires - a.hires),
    sph: [...all].sort((a, b) => b.sph - a.sph),
    hireRate: [...all].sort((a, b) => b.hireRate - a.hireRate),
  }
  const q1 = Math.floor(all.length * 0.25)
  const isTopQ = arr => arr.findIndex(x => x.name === r.name) < q1

  const topCount = [isTopQ(sorted.hires), isTopQ(sorted.sph), isTopQ(sorted.hireRate)]
    .filter(Boolean).length
  if (topCount >= 2) return { icon: '🏅', name: 'Elite Performer', color: '#FFD700' }

  const hist = getHireHistory(r.name).filter(x => x !== null)
  const improving = hist.length >= 3 && hist[hist.length - 1] > hist[0]
  if (improving && r.hires < 15) return { icon: '🌱', name: 'Rising Recruiter', color: '#00E676' }
  if (r.calls > 600 && r.hireRate < 8) return { icon: '🔥', name: 'Dialing Machine', color: '#FF6B35' }
  if (r.hireRate > 12 && r.calls < 600) return { icon: '🎯', name: 'Closer', color: '#00E5FF' }
  return { icon: '⚡', name: 'Speed Burner', color: '#B388FF' }
}

export function getTrendIndicator(name) {
  const h = getHireHistory(name).map(x => x ?? 0)
  const first = h.slice(0, 3).reduce((a, b) => a + b, 0)
  const last = h.slice(3).reduce((a, b) => a + b, 0)
  if (last > first + 3) return { label: 'Heating Up 🔥', color: '#FF6B35' }
  if (last < first - 3) return { label: 'Cooling Down 🧊', color: '#64B5F6' }
  return { label: 'Steady 📊', color: '#8892A4' }
}
