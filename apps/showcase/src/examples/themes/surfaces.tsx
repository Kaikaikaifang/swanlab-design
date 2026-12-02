/** Surfaces and lines as the tokens name them; switch Light / Dark / Both to read the same names in each mode. */
export default function Surfaces() {
  const cell = { padding: 12, borderRadius: 8, fontSize: 12, fontFamily: 'var(--sl-font-mono)' } as const
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12, width: '100%', maxWidth: 720 }}>
      <div style={{ ...cell, background: 'var(--sl-surface-default)', border: '1px solid var(--sl-border-default)' }}>surface-default</div>
      <div style={{ ...cell, background: 'var(--sl-surface-raised)', border: '1px solid var(--sl-border-default)' }}>surface-raised</div>
      <div style={{ ...cell, background: 'var(--sl-surface-overlay)', border: '1px solid var(--sl-border-strong)' }}>surface-overlay</div>
      <div style={{ ...cell, background: 'var(--sl-surface-inset)' }}>surface-inset</div>
      <div style={{ ...cell, background: 'var(--sl-surface-default)', border: '1px solid var(--sl-border-subtle)' }}>border-subtle</div>
      <div style={{ ...cell, background: 'var(--sl-surface-default)', border: '1px solid var(--sl-border-default)' }}>border-default</div>
      <div style={{ ...cell, background: 'var(--sl-surface-default)', border: '1px solid var(--sl-border-strong)' }}>border-strong</div>
      <div style={{ ...cell, background: 'var(--sl-surface-raised)', boxShadow: 'var(--sl-shadow-md)' }}>shadow-md</div>
    </div>
  )
}
