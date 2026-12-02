import foundation from '../../../../../design/tokens/foundation.css?raw'
import boring from '../../../../../design/tokens/theme-boring.css?raw'

type Vars = Map<string, string>

/** `--sl-*` declarations of a file, in order, split into the light and the dark set. */
function parseVars(css: string, light: Vars, dark: Vars) {
  for (const [, selector, body] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const isDark = /data-theme="(dark|boring-dark)"/.test(selector) && !/:root/.test(selector)
    const isLight = /:root/.test(selector) && !/data-theme="(dark|boring-dark)"/.test(selector)
    if (!isDark && !isLight) continue
    const target = isDark ? dark : light
    for (const [, name, value] of body.matchAll(/(--sl-[a-z0-9-]+):\s*([^;]+);/g)) target.set(name, value.trim())
  }
}

const lightVars: Vars = new Map()
const darkVars: Vars = new Map()
parseVars(foundation, lightVars, darkVars)
parseVars(boring, lightVars, darkVars)

const COLOR = /^(#|oklch\(|oklab\(|rgb|hsl|color\()/

function resolve(vars: Vars, value: string): string {
  let current = value
  for (let i = 0; i < 6; i++) {
    const match = current.match(/^var\((--sl-[a-z0-9-]+)\)$/)
    if (!match) break
    current = vars.get(match[1]) ?? current
  }
  return current
}

function isColor(value: string): boolean {
  return COLOR.test(value.trim())
}

/**
 * A token group from the generated CSS itself (the same files the products load), so the
 * swatches and values cannot drift from what ships. `brand`, `neutral`, `status`,
 * `chart.series`, `surface`, `text`, `space`, `radius`… name the family after `--sl-`.
 */
export function TokensBlock({ group }: { group: string }) {
  const prefix = `--sl-${group}.`.replace('.', '-')
  const names = [...lightVars.keys(), ...darkVars.keys()].filter(name => name.startsWith(prefix))
  const unique = [...new Set(names)].sort()
  const colorGroup = unique.some(name => isColor(resolve(lightVars, lightVars.get(name) ?? '')) || isColor(resolve(darkVars, darkVars.get(name) ?? '')))
  return (
    <table>
      <thead>
        <tr>
          <th>token</th>
          {colorGroup ? <><th>Boring Light</th><th>Boring Dark</th></> : <><th>值</th><th>暗色</th></>}
        </tr>
      </thead>
      <tbody>
        {unique.map(name => {
          const light = lightVars.has(name) ? resolve(lightVars, lightVars.get(name)!) : ''
          const dark = darkVars.has(name) ? resolve(darkVars, darkVars.get(name)!) : light
          return (
            <tr key={name}>
              <td><code>{name}</code></td>
              <td>
                {colorGroup && isColor(light) ? <span className="swatch mr-2" style={{ background: light }} /> : null}
                <code>{light || '—'}</code>
              </td>
              <td>
                {colorGroup && isColor(dark) ? <span className="swatch mr-2" style={{ background: dark }} /> : null}
                <code>{dark || '—'}</code>
              </td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}
