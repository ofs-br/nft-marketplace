import { mkdirSync, writeFileSync } from 'node:fs'
import { spawn } from 'node:child_process'
import { setTimeout as delay } from 'node:timers/promises'

const pages = ['/', '/nfts/nft_1']
const profiles = ['mobile', 'desktop']
const runs = 3

function median(values) {
  const sorted = [...values].sort((a, b) => a - b)
  return sorted[Math.floor(sorted.length / 2)]
}

async function runCmd(cmd, args, opts = {}) {
  await new Promise((resolve, reject) => {
    const child = spawn(cmd, args, { stdio: 'inherit', shell: process.platform === 'win32', ...opts })
    child.on('exit', (code) => (code === 0 ? resolve() : reject(new Error(`${cmd} exited ${code}`))))
  })
}

async function main() {
  mkdirSync('reports/lighthouse', { recursive: true })
  await runCmd('pnpm', ['build'])
  const preview = spawn('pnpm', ['preview', '--host', '127.0.0.1', '--port', '4173'], { stdio: 'inherit', shell: process.platform === 'win32' })
  await delay(3000)

  try {
    const summary = []
    for (const page of pages) {
      for (const profile of profiles) {
        const scores = []
        for (let i = 1; i <= runs; i += 1) {
          const base = `reports/lighthouse${page.replace(/\//g, '_') || '_home'}-${profile}-${i}`.replace('__', '_')
          const url = `http://127.0.0.1:4173${page}`
          const flags = ['--output=json', '--output=html', `--output-path=${base}`, '--chrome-flags="--headless=new"']
          if (profile === 'desktop') flags.push('--preset=desktop')
          await runCmd('pnpm', ['exec', 'lighthouse', url, ...flags])
          const report = await import(`../${base}.report.json`, { with: { type: 'json' } })
          const c = report.default.categories
          scores.push({
            performance: c.performance.score * 100,
            accessibility: c.accessibility.score * 100,
            bestPractices: c['best-practices'].score * 100,
            seo: c.seo.score * 100,
            lcp: report.default.audits['largest-contentful-paint'].numericValue,
            cls: report.default.audits['cumulative-layout-shift'].numericValue,
            tbt: report.default.audits['total-blocking-time'].numericValue,
          })
        }
        summary.push({
          page,
          profile,
          median: {
            performance: median(scores.map((s) => s.performance)),
            accessibility: median(scores.map((s) => s.accessibility)),
            bestPractices: median(scores.map((s) => s.bestPractices)),
            seo: median(scores.map((s) => s.seo)),
            lcp: median(scores.map((s) => s.lcp)),
            cls: median(scores.map((s) => s.cls)),
            tbt: median(scores.map((s) => s.tbt)),
          },
          runs: scores,
        })
      }
    }
    writeFileSync('reports/lighthouse/summary.json', JSON.stringify(summary, null, 2))
    console.log('Lighthouse summary written to reports/lighthouse/summary.json')
  } finally {
    preview.kill('SIGTERM')
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
