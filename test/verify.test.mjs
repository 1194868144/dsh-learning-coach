import assert from 'node:assert/strict'
import { promises as fs } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'

import { DEFAULT_ALLOW, commandAllowed, runCommand } from '../lib/verify.js'

async function tempDir(t) {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'lc-verify-'))
  t.after(async () => {
    // A timed-out child may still hold its cwd for a moment on Windows.
    for (let attempt = 0; attempt < 10; attempt += 1) {
      try {
        await fs.rm(dir, { recursive: true, force: true })
        return
      } catch (error) {
        if (error.code !== 'EBUSY' && error.code !== 'EPERM') return
        await new Promise((resolve) => setTimeout(resolve, 200))
      }
    }
  })
  return dir
}

test('commandAllowed accepts whitelisted runners and subcommands', () => {
  for (const command of [
    'node check.mjs',
    'node --test test/',
    'npm test -- --run',
    'pnpm vitest run',
    'npx vitest run',
    'python -m pytest',
    'mvn -q test',
    'java Main',
  ]) {
    assert.equal(commandAllowed(command).ok, true, command)
  }
  assert.equal(commandAllowed('"C:\\Program Files\\nodejs\\node.exe" check.mjs').ok, true)
  assert.equal(commandAllowed('node -e "console.log(\'; not a chain\')"').ok, true)
  assert.equal(DEFAULT_ALLOW.includes('node'), true)
  for (const runner of ['gcc', 'g++', 'make', 'ruby', 'php', 'cargo', 'dotnet']) {
    assert.equal(commandAllowed(`${runner} check`).ok, true, runner)
  }
})

test('commandAllowed rejects chains, redirection, substitution, and unknown runners', () => {
  for (const command of [
    'node a.js; rm -rf x',
    'node a.js && rm x',
    'node a.js || rm x',
    'node a.js | tee out.txt',
    'node a.js > out.txt',
    'node a.js < input.txt',
    'node `whoami`',
    'node $(whoami)',
    'node a.js\nrm x',
    'bash -c "rm -rf x"',
    'rm -rf x',
    '',
  ]) {
    const result = commandAllowed(command)
    assert.equal(result.ok, false, command)
    assert.equal(typeof result.reason, 'string')
  }
})

test('runCommand captures success and failure', async (t) => {
  const cwd = await tempDir(t)

  const ok = await runCommand('node -e "console.log(\'hello\')"', { cwd })
  assert.equal(ok.pass, true)
  assert.equal(ok.exitCode, 0)
  assert.match(ok.output, /hello/)
  assert.equal(ok.timedOut, false)

  const failed = await runCommand('node -e "console.error(\'boom\'); process.exit(3)"', { cwd })
  assert.equal(failed.pass, false)
  assert.equal(failed.exitCode, 3)
  assert.match(failed.output, /boom/)
})

test('runCommand strips ANSI and bounds the tail', async (t) => {
  const cwd = await tempDir(t)
  const ansi = await runCommand('node -e "process.stdout.write(\'\\u001b[31mred\\u001b[0m\')"', { cwd })
  assert.match(ansi.output, /red/)
  assert.equal(ansi.output.includes('\u001b'), false)

  const long = await runCommand(
    'node -e "process.stdout.write(\'x\'.repeat(5000))"',
    { cwd, tailChars: 100 },
  )
  assert.equal(long.pass, true)
  assert.match(long.output, /输出前部已截断/)
  assert.ok(long.output.length < 300)
})

test('runCommand enforces a timeout', async (t) => {
  const cwd = await tempDir(t)
  const result = await runCommand('node -e "setTimeout(() => {}, 1200)"', {
    cwd,
    timeoutMs: 150,
  })
  assert.equal(result.pass, false)
  assert.equal(result.timedOut, true)
  assert.ok(result.durationMs < 3000)
})

test('runCommand reports a missing executable without throwing', async (t) => {
  const cwd = await tempDir(t)
  const result = await runCommand('node definitely-missing-file.js', { cwd })
  assert.equal(result.pass, false)
  assert.notEqual(result.exitCode, 0)
  assert.match(result.output, /Cannot find module|MODULE_NOT_FOUND/)
})
