// Runs Vitest for "npm test".
//
// Why not call Vitest directly? On Windows, VS Code can open a terminal in
// "c:\..." instead of "C:\...". Vitest treats those as two different folders
// and fails with "failed to find the current suite". This looks up the
// folder's true name first, then starts Vitest from there.
import { spawnSync } from 'node:child_process'
import { realpathSync } from 'node:fs'
import { join } from 'node:path'

const root = realpathSync.native(process.cwd())
const vitest = join(root, 'node_modules', 'vitest', 'vitest.mjs')

const result = spawnSync(process.execPath, [vitest, 'run', ...process.argv.slice(2)], {
  cwd: root,
  stdio: 'inherit',
})

process.exit(result.status ?? 1)
