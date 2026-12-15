// PostToolUse hook: run `eslint --fix` on the .ts/.tsx file Claude just wrote or edited.
import { execFileSync } from 'node:child_process'
import path from 'node:path'

let input = ''
process.stdin.on('data', (d) => (input += d))
process.stdin.on('end', () => {
  const file = JSON.parse(input || '{}').tool_input?.file_path ?? ''
  if (!/\.(ts|tsx)$/.test(file) || file.includes('node_modules')) return
  const root = process.env.CLAUDE_PROJECT_DIR ?? process.cwd()
  const eslint = path.join(root, 'node_modules', 'eslint', 'bin', 'eslint.js')
  execFileSync(process.execPath, [eslint, '--fix', file], { cwd: root, stdio: 'inherit' })
})
