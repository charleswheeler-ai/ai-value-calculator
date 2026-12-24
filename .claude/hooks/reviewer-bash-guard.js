// Keeps the reviewer subagent read-only: its Bash can only run "git diff" and "npm test".
// Claude Code starts this script before each command: see "hooks" in .claude/agents/reviewer.md.
import { readFileSync } from 'node:fs'

// Plain words only after "git diff", so nothing can be chained on or sent to a file.
// No "*" either, as it turns into file names, which git could read as options
const GIT_DIFF = /^git diff( [\w./:=@^~-]+)*$/
// "git diff --output" would write a file. Git also accepts it shortened, e.g. "--out"
const WRITES_A_FILE = / --o/

function isAllowed(command) {
  if (command === 'npm test') return true
  return GIT_DIFF.test(command) && !WRITES_A_FILE.test(command)
}

let allowed = false
try {
  allowed = isAllowed(JSON.parse(readFileSync(0, 'utf8')).tool_input.command.trim())
} catch {
  // If the command can't be read, block it
}

// Exit code 2 blocks the command and sends the message back to the reviewer
if (!allowed) {
  console.error(
    'Blocked: the reviewer can only run "npm test" or "git diff" (plain options and paths, no quotes, pipes, "&&" or redirects). Use Read, Grep and Glob for everything else.',
  )
  process.exit(2)
}
