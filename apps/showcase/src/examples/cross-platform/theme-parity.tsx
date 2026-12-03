import { themeBoring, themeBoringDark } from '@swanlab/core/theme'

const entries = [
  { label: 'surface/default', css: 'var(--sl-surface-default)', light: themeBoring.color.surface.default, dark: themeBoringDark.color.surface.default },
  { label: 'text/default', css: 'var(--sl-text-default)', light: themeBoring.color.text.default, dark: themeBoringDark.color.text.default },
  { label: 'accent/strong', css: 'var(--sl-accent-strong)', light: themeBoring.color.accent.strong, dark: themeBoringDark.color.accent.strong },
  { label: 'chart/series/1', css: 'var(--sl-chart-series-1)', light: themeBoring.color.chart.series['1'], dark: themeBoringDark.color.chart.series['1'] },
]

/** CSS variables and generated RN values are shown side by side; this is not an RN device render. */
export default function ThemeParity() {
  return (
    <div className="grid w-full max-w-[760px] grid-cols-[repeat(auto-fit,minmax(280px,1fr))] gap-4">
      {[{ mode: 'Boring', theme: themeBoring }, { mode: 'Boring Dark', theme: themeBoringDark }].map(({ mode, theme }) => (
        <section key={mode} data-theme={mode === 'Boring' ? 'boring' : 'boring-dark'} className={`${mode === 'Boring' ? 'light' : 'dark'} rounded-container border border-line-hairline bg-layer-canvas p-4 text-foreground`}>
          <h3 className="mb-3 font-mono text-caption text-foreground-muted">{mode} · CSS / RN</h3>
          <div className="flex flex-col gap-3">
            {entries.map(entry => {
              const value = mode === 'Boring' ? entry.light : entry.dark
              return (
                <div key={entry.label} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 text-caption">
                  <span className="font-mono text-foreground-muted">{entry.label}</span>
                  <span className="inline-flex items-center gap-2">
                    <span aria-label={`CSS ${entry.label}`} className="h-5 w-5 rounded-sticker border border-line-seam" style={{ background: entry.css }} />
                    <span aria-label={`RN ${entry.label} ${value}`} className="h-5 w-5 rounded-sticker border border-line-seam" style={{ background: value }} />
                    <code className="text-foreground-hint">{value}</code>
                  </span>
                </div>
              )
            })}
          </div>
        </section>
      ))}
    </div>
  )
}
