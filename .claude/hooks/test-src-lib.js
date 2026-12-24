// Runs the tests after Claude edits a file in src/lib/.
// Claude Code starts this script itself: see "hooks" in .claude/settings.json.
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { dirname, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { stripVTControlCharacters } from 'node:util'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..')

// Claude Code sends the details of the edit as JSON
const { tool_input: toolInput } = JSON.parse(readFileSync(0, 'utf8'))
const editedFile = relative(root, resolve(root, toolInput?.file_path ?? '')).replaceAll('\\', '/')

if (!editedFile.toLowerCase().startsWith('src/lib/')) process.exit(0)

const result = spawnSync('npm test -- --run', {
  cwd: root,
  shell: true,
  encoding: 'utf8',
  timeout: 100_000,
})
const output = stripVTControlCharacters(`${result.stdout ?? ''}${result.stderr ?? ''}`).trim()

// Exit code 2 is how a hook sends a problem back to Claude
if (result.status !== 0) {
  console.error(
    [
      `TESTS FAILED after editing ${editedFile}.`,
      'You must fix this before doing anything else. Do not move on while tests are failing.',
      'Do not delete or weaken a test, or change an expected number, just to make it pass.',
      '',
      output.slice(-6000) || `npm test could not run: ${result.error?.message ?? 'no output'}`,
    ].join('\n'),
  )
  process.exit(2)
}

const count = output.match(/Tests\s+(.+)/)?.[1] ?? 'all passed'
const message = `Tests passed after editing ${editedFile}: ${count}`
console.log(
  JSON.stringify({
    systemMessage: message, // shown to the user
    hookSpecificOutput: { hookEventName: 'PostToolUse', additionalContext: message }, // shown to Claude
  }),
)
