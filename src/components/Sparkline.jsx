export function Sparkline({ data }) {
  const vals = data.map(v => v ?? 0)
  const max = Math.max(...vals, 1)
  return (
    <span style={{ display: 'inline-flex', alignItems: 'flex-end', gap: '2px', height: '18px', verticalAlign: 'middle' }}>
      {vals.map((v, i) => (
        <span key={i} style={{
          width: '4px',
          borderRadius: '1px',
          height: `${Math.max(2, Math.round((v / max) * 16))}px`,
          background: v === Math.max(...vals) ? 'var(--gold)' : 'var(--cyan)',
          opacity: 0.8,
        }} />
      ))}
    </span>
  )
}
