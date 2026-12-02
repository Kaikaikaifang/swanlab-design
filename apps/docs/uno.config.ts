import { defineConfig, presetUno } from 'unocss'

import presetSwanLab from '../../design/tokens/uno-preset'

// The gallery is the reference consumer of the design system's own preset: utilities such as
// `p-8` or `flex` come from presetUno, every colour, surface and status class from the
// SwanLab token preset, so the page layer reads the same `--sl-*` variables as the components.
export default defineConfig({
  presets: [presetUno(), presetSwanLab()],
})
