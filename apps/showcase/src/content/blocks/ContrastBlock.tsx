import metrics from '../../data/metrics.json'

type Row = { state: string; name: string; minimum: number; ratio: number }

const rows = (metrics.contrast.semantic as { rows?: Row[] }).rows ?? []
const series = (metrics.contrast.chart as { entries?: { name: string; light: number; dark: number }[] }).entries ?? []

/**
 * Contrast evidence, straight from the check scripts (tokens:contrast). Text, interaction
 * and status pairs must reach 4.5:1 (focus 3:1); chart series must reach 3:1 on both
 * canvases. Two thresholds, two tables — never blended into one claim.
 */
export function ContrastBlock({ scope = 'semantic' }: { scope?: string }) {
  if (scope === 'chart') {
    return (
      <table>
        <thead>
          <tr><th>系列</th><th>浅色画布 #ffffff</th><th>深色画布 #1c1917</th></tr>
        </thead>
        <tbody>
          {series.map(entry => (
            <tr key={entry.name}>
              <td><code>--sl-chart-series-{entry.name}</code></td>
              <td>{entry.light.toFixed(2)}:1</td>
              <td>{entry.dark.toFixed(2)}:1</td>
            </tr>
          ))}
        </tbody>
      </table>
    )
  }
  const states = [...new Set(rows.map(row => row.state))]
  const names = [...new Set(rows.map(row => row.name))]
  return (
    <table>
      <thead>
        <tr><th>配对</th><th>门槛</th>{states.map(state => <th key={state}>{state}</th>)}</tr>
      </thead>
      <tbody>
        {names.map(name => (
          <tr key={name}>
            <td><code>{name}</code></td>
            <td>{rows.find(row => row.name === name)?.minimum}:1</td>
            {states.map(state => (
              <td key={state}>{rows.find(row => row.name === name && row.state === state)?.ratio.toFixed(2)}:1</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
