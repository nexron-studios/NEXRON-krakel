// Runs Impeccable's detector over the frontend and turns its findings into a CI gate.
// Quality findings (contrast, hidden content, broken layout) fail the job; slop
// findings only annotate the PR, because the house rules allow some of them.
// URLs are scanned twice, at desktop and at phone width, because a fix for one
// breaks the other (frontend/_frontend-CLAUDE.md, "Every form factor").
// Usage: node design-gate.mjs <dir-or-url> [<dir-or-url> ...]

import { spawnSync } from 'node:child_process'
import path from 'node:path'

const IMPECCABLE = 'impeccable@4'
const EXIT_FINDINGS = 2
// Several URLs plus a source folder can exceed spawnSync's default 1 MB of stdout
const MAX_OUTPUT_BYTES = 64 * 1024 * 1024
// iPhone 13 to 15, the narrow end of the layout test's phone widths
const PHONE_VIEWPORT = '390x844'

const targets = process.argv.slice(2)
if (targets.length === 0) {
  console.error('design-gate: pass the frontend source folder, e.g. src')
  process.exit(1)
}

const isUrl = (target) => /^https?:\/\//.test(target)

const detect = (scanTargets, extraArgs = []) => {
  const scan = spawnSync(
    'npx',
    ['--yes', IMPECCABLE, 'detect', '--json', ...extraArgs, ...scanTargets],
    {
      encoding: 'utf8',
      maxBuffer: MAX_OUTPUT_BYTES,
      shell: process.platform === 'win32'
    }
  )
  if (scan.error) throw scan.error
  if (scan.status !== 0 && scan.status !== EXIT_FINDINGS) {
    console.error(scan.stderr)
    throw new Error(`impeccable detect failed with exit code ${scan.status}`)
  }
  return JSON.parse(scan.stdout || '[]')
}

const urls = targets.filter(isUrl)
const desktopFindings = detect(targets)
const phoneFindings = urls.length > 0 ? detect(urls, ['--viewport', PHONE_VIEWPORT]) : []
const findings = [
  ...desktopFindings.map((finding) => ({ ...finding, width: 'desktop' })),
  ...phoneFindings.map((finding) => ({ ...finding, width: 'phone' }))
]
const escape = (text) => text.replace(/%/g, '%25').replace(/\r/g, '%0D').replace(/\n/g, '%0A')

for (const finding of findings) {
  const level = finding.category === 'quality' ? 'error' : 'warning'
  const title = `${finding.antipattern} (${finding.category})`
  // URL findings have no source line, so they name the page, width and element instead of a file
  const isPage = isUrl(finding.file)
  const location = isPage
    ? ''
    : `file=${path.relative(process.cwd(), finding.file)},line=${finding.line || 1},`
  const where = isPage ? `${finding.file} [${finding.width}] ${finding.selector ?? ''}: ` : ''
  console.log(
    `::${level} ${location}title=${escape(title)}::${escape(`${where}${finding.snippet}. ${finding.description}`)}`
  )
}

const qualityCount = findings.filter((finding) => finding.category === 'quality').length
console.log(`design-gate: ${findings.length} findings, ${qualityCount} blocking`)
if (qualityCount > 0) process.exit(1)
