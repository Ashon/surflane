#!/usr/bin/env node
// surflane-lint [path…] [--json]: lints the CSS and class strings under each path
// (src by default) and exits 1 when anything breaks a rule.
import { collectFiles, lintFile, rules } from '../index.js'

const args = process.argv.slice(2)
if (args.includes('--help') || args.includes('-h')) {
  console.log(`Usage: surflane-lint [path…] [--json]

Lints CSS files and the class strings of TSX, JSX, HTML, Vue, Svelte and Astro
files under each path (default: src). Rules:
${Object.entries(rules)
  .map(([name, text]) => `  ${name}: ${text}`)
  .join('\n')}

Add a surflane-lint-ignore comment on a line, or on the line before it, to keep an
exception there.`)
  process.exit(0)
}
const paths = args.filter((arg) => !arg.startsWith('--'))
const findings = collectFiles(paths.length ? paths : ['src']).flatMap(lintFile)
if (args.includes('--json')) console.log(JSON.stringify(findings, null, 2))
else {
  for (const f of findings)
    console.log(
      `${f.file}:${f.line}:${f.column}  ${f.rule}  ${f.text}\n  ${f.message}`,
    )
  console.log(
    findings.length
      ? `\n${findings.length} finding${findings.length === 1 ? '' : 's'}`
      : 'No findings',
  )
}
process.exitCode = findings.length ? 1 : 0
