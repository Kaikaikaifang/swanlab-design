#!/usr/bin/env node
/**
 * Generates apps/showcase/src/data/metrics.json: every number the showcase site states
 * ("215 token leaves", "68 contrast pairs", "23 unit tests") comes from a script run,
 * never from a hand-typed figure. `--check` regenerates and compares (CI); the file
 * holds no timestamp or commit so the comparison is exact.
 *
 *   node scripts/showcase-metrics.mjs           # write
 *   node scripts/showcase-metrics.mjs --check   # exit 1 when the file is stale
 */

import { readFileSync, writeFileSync, readdirSync } from 'fs'
import { resolve, dirname, join } from 'path'
import { fileURLToPath } from 'url'
import { execFileSync } from 'child_process'

import { semanticContrastReport, contrast, tokenValue } from './check-semantic-contrast.mjs'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const OUT = resolve(ROOT, 'apps/showcase/src/data/metrics.json')
const CHECK = process.argv.includes('--check')

function run(command, args, cwd = ROOT) {
  return execFileSync(command, args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim()
}

function firstNumber(text, pattern) {
  const match = text.match(pattern)
  if (!match) throw new Error(`Could not read a number from script output: ${pattern}\n${text}`)
  return Number(match[1])
}

function tokenLeaves() {
  const tokens = JSON.parse(readFileSync(resolve(ROOT, 'design/tokens/tokens.json'), 'utf8'))
  let count = 0
  const walk = node => {
    for (const [key, value] of Object.entries(node)) {
      if (key.startsWith('$') || value == null || typeof value !== 'object') continue
      if ('$value' in value) count++
      else walk(value)
    }
  }
  walk(tokens)
  return count
}

function chartSeries() {
  const tokens = JSON.parse(readFileSync(resolve(ROOT, 'design/tokens/tokens.json'), 'utf8'))
  return Object.entries(tokens.color.chart.series).map(([name, token]) => ({
    name,
    light: Number(contrast(token.$value, '#ffffff').toFixed(2)),
    dark: Number(contrast(token.$extensions?.modes?.dark ?? token.$value, '#1c1917').toFixed(2)),
  }))
}

function componentPages() {
  const dir = resolve(ROOT, 'design/showcase/components')
  const names = []
  for (const file of readdirSync(dir)) {
    if (!file.endsWith('.md') || file === 'README.md') continue
    const title = readFileSync(join(dir, file), 'utf8').match(/^title:\s*(.+)$/m)
    if (!title) throw new Error(`design/showcase/components/${file} has no title in its front matter`)
    names.push(title[1].trim())
  }
  return names.sort()
}

function metrics() {
  const rn = run('node', ['scripts/build-tokens-rn.mjs', '--check'])
  const raft = run('node', ['scripts/check-raft-compat.mjs'])
  // Vitest 5 writes its JSON report to a file and prints a notice to stdout.
  const reportPath = resolve(ROOT, '.vitest/showcase-metrics.json')
  run('pnpm', ['exec', 'vitest', 'run', '--reporter=json', `--outputFile=${reportPath}`])
  const unit = JSON.parse(readFileSync(reportPath, 'utf8'))
  const browserList = run('pnpm', ['exec', 'playwright', 'test', '--list'])
  const report = semanticContrastReport()
  const textPairs = report.filter(entry => entry.minimum >= 4.5)
  const components = componentPages()
  const series = chartSeries()
  return {
    tokens: { leaves: tokenLeaves() },
    rn: { colorLeaves: firstNumber(rn, /(\d+) color leaves/) },
    raftCompat: {
      aliases: firstNumber(raft, /(\d+) aliases/),
      hostStates: firstNumber(raft, /(\d+) host states/),
      contrastChecks: firstNumber(raft, /(\d+) contrast checks/),
    },
    contrast: {
      semantic: {
        states: [...new Set(report.map(entry => entry.state))],
        pairs: report.length,
        textMinimum: 4.5,
        textPairs: textPairs.length,
        textMinRatio: Number(Math.min(...textPairs.map(entry => entry.ratio)).toFixed(2)),
        nonTextMinimum: 3,
        nonTextPairs: report.length - textPairs.length,
        nonTextMinRatio: Number(Math.min(...report.filter(entry => entry.minimum < 4.5).map(entry => entry.ratio)).toFixed(2)),
        rows: report.map(entry => ({ state: entry.state, name: entry.name, minimum: entry.minimum, ratio: Number(entry.ratio.toFixed(2)) })),
      },
      chart: {
        series: series.length,
        entries: series,
        minimum: 3,
        lightMinRatio: Math.min(...series.map(entry => entry.light)),
        darkMinRatio: Math.min(...series.map(entry => entry.dark)),
      },
    },
    components: { count: components.length, names: components },
    tests: {
      unit: unit.numTotalTests,
      browser: browserList.split('\n').filter(line => line.includes('›')).length,
    },
  }
}

const next = JSON.stringify(metrics(), null, 2) + '\n'
if (CHECK) {
  const current = readFileSync(OUT, 'utf8')
  if (current !== next) {
    console.error('apps/showcase/src/data/metrics.json is stale; run `node scripts/showcase-metrics.mjs`.')
    process.exit(1)
  }
  console.log('Showcase metrics are up to date.')
} else {
  writeFileSync(OUT, next)
  console.log(`Wrote ${OUT}`)
}
