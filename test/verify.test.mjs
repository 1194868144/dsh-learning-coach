import assert from 'node:assert/strict'
import childProcess, { spawn } from 'node:child_process'
import { EventEmitter } from 'node:events'
import { syncBuiltinESMExports } from 'node:module'
import { promises as fs, readFileSync } from 'node:fs'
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

function isAlive(pid) {
  if (process.platform === 'linux') {
    // A killed descendant may linger as a zombie until its new parent reaps it.
    // It no longer runs, but kill(pid, 0) still succeeds, so read the state.
    try {
      const stat = readFileSync(`/proc/${pid}/stat`, 'utf8')
      const state = stat.slice(stat.lastIndexOf(')') + 2, stat.lastIndexOf(')') + 3)
      if (state === 'Z') return false
    } catch (error) {
      if (error.code === 'ENOENT') return false
      throw error
    }
  }
  try {
    process.kill(pid, 0)
    return true
  } catch (error) {
    if (error.code !== 'ESRCH') throw error
    return false
  }
}

async function waitForDead(pid, timeoutMs = 2000) {
  const deadline = Date.now() + timeoutMs
  while (Date.now() < deadline) {
    if (!isAlive(pid)) return
    await new Promise((resolve) => setTimeout(resolve, 25))
  }
}

async function stopProcess(pid) {
  if (!isAlive(pid)) return
  if (process.platform !== 'win32') {
    try {
      process.kill(pid, 'SIGKILL')
    } catch (error) {
      if (error.code !== 'ESRCH') throw error
    }
    return
  }
  await new Promise((resolve, reject) => {
    const killer = spawn('taskkill', ['/pid', String(pid), '/T', '/F'], {
      stdio: 'ignore', windowsHide: true, timeout: 5000,
    })
    killer.once('error', reject)
    killer.once('close', resolve)
  })
}

async function treeFixture(cwd) {
  // Record three generations independently; the shell is an additional parent.
  await fs.writeFile(path.join(cwd, 'tree.mjs'), `
    import { spawn } from 'node:child_process'
    import { writeFileSync } from 'node:fs'
    writeFileSync('tree.pid', String(process.pid))
    spawn(process.execPath, ['branch.mjs'], { stdio: 'ignore' })
    setInterval(() => {}, 100)
  `)
  await fs.writeFile(path.join(cwd, 'branch.mjs'), `
    import { spawn } from 'node:child_process'
    import { writeFileSync } from 'node:fs'
    writeFileSync('branch.pid', String(process.pid))
    spawn(process.execPath, ['leaf.mjs'], { stdio: 'ignore' })
    setInterval(() => {}, 100)
  `)
  await fs.writeFile(path.join(cwd, 'leaf.mjs'), `
    import { writeFileSync } from 'node:fs'
    writeFileSync('leaf.pid', String(process.pid))
    setInterval(() => {}, 100)
  `)
}

async function waitForTree(cwd) {
  const deadline = Date.now() + 2000
  while (Date.now() < deadline) {
    try {
      const pids = await Promise.all(['tree', 'branch', 'leaf'].map(async (name) =>
        Number(await fs.readFile(path.join(cwd, `${name}.pid`), 'utf8'))))
      if (pids.every((pid) => Number.isInteger(pid) && pid > 0)) return pids
    } catch (error) {
      if (error.code !== 'ENOENT') throw error
    }
    await new Promise((resolve) => setTimeout(resolve, 25))
  }
  assert.fail('process tree did not become ready')
}

for (const reason of ['timeout', 'abort']) {
  test(`runCommand kills every generation before resolving after ${reason}`, async (t) => {
    const cwd = await tempDir(t)
    await treeFixture(cwd)
    const controller = new AbortController()
    const pending = runCommand('node tree.mjs', {
      cwd, signal: controller.signal, timeoutMs: reason === 'timeout' ? 3000 : 10_000,
    })
    let pids = []
    try {
      pids = await waitForTree(cwd)
      assert.ok(pids.every(isAlive), 'all generations must be running before termination')
      if (reason === 'abort') controller.abort()
      const result = await pending
      assert.equal(result.pass, false)
      assert.equal(result.timedOut, reason === 'timeout')
      assert.equal(result.aborted, reason === 'abort')
      assert.doesNotMatch(result.output, /无法清理验收进程树/)
      assert.ok(result.durationMs < 9000)
      for (const pid of pids) {
        await waitForDead(pid)
        assert.equal(isAlive(pid), false, `process ${pid} survived ${reason}`)
      }
    } finally {
      controller.abort()
      await pending
      // Also recover a partially started fixture if its readiness assertion failed.
      for (const name of ['tree', 'branch', 'leaf']) {
        const pid = Number(await fs.readFile(path.join(cwd, `${name}.pid`), 'utf8').catch(() => ''))
        if (pid > 0) await stopProcess(pid)
      }
    }
  })
}

test('runCommand does not start an already-aborted command', async (t) => {
  const cwd = await tempDir(t)
  const controller = new AbortController()
  controller.abort()
  const result = await runCommand('node -e "require(\'node:fs\').writeFileSync(\'started\', \'yes\')"', {
    cwd, signal: controller.signal,
  })
  assert.equal(result.pass, false)
  assert.equal(result.aborted, true)
  assert.equal(result.timedOut, false)
  await assert.rejects(fs.access(path.join(cwd, 'started')), { code: 'ENOENT' })
})

async function withFakeProcesses(check, { platform = 'win32', killImpl } = {}) {
  const platformDescriptor = Object.getOwnPropertyDescriptor(process, 'platform')
  Object.defineProperty(process, 'platform', { value: platform, configurable: true })
  const originalKill = process.kill
  const killCalls = []
  process.kill = (pid, signal) => {
    killCalls.push({ pid, signal })
    if (killImpl) return killImpl(pid, signal)
    return true
  }
  const command = Object.assign(new EventEmitter(), {
    pid: 12345, exitCode: null, signalCode: null, kills: 0,
    kill() { this.kills += 1; return true },
  })
  const killer = new EventEmitter()
  const spawnCalls = []
  let treeKills = 0
  const originalSpawn = childProcess.spawn
  childProcess.spawn = (executable, args, options) => {
    const spawnOptions = Array.isArray(args) ? options : args
    spawnCalls.push({ executable, args: Array.isArray(args) ? args : [], options: spawnOptions })
    if (executable === 'taskkill') { treeKills += 1; return killer }
    return command
  }
  syncBuiltinESMExports()
  try {
    await check({ command, killer, treeKills: () => treeKills, killCalls, spawnCalls })
  } finally {
    command.emit('close', 1, null)
    killer.emit('close', 0, null)
    childProcess.spawn = originalSpawn
    process.kill = originalKill
    Object.defineProperty(process, 'platform', platformDescriptor)
    syncBuiltinESMExports()
  }
}

test('runCommand waits for taskkill when the command closes first', async (t) => {
  const cwd = await tempDir(t)
  await withFakeProcesses(async ({ command, killer, treeKills }) => {
    const controller = new AbortController()
    let resolved = false
    const pending = runCommand('node fixture.mjs', { cwd, signal: controller.signal })
      .then((result) => { resolved = true; return result })
    controller.abort()
    command.emit('close', 0, null)
    await new Promise((resolve) => setTimeout(resolve, 30))
    assert.equal(resolved, false)
    killer.emit('close', 0, null)
    const result = await pending
    assert.equal(result.pass, false)
    assert.equal(result.aborted, true)
    assert.equal(command.kills, 0)
    assert.equal(treeKills(), 1)
  }, { platform: 'win32' })
})

for (const failure of ['error', 'nonzero']) {
  test(`runCommand waits for command.close after taskkill ${failure}`, async (t) => {
    const cwd = await tempDir(t)
    await withFakeProcesses(async ({ command, killer, treeKills }) => {
      const controller = new AbortController()
      let resolved = false
      const pending = runCommand('node fixture.mjs', { cwd, signal: controller.signal, timeoutMs: 20 })
        .then((result) => { resolved = true; return result })
      controller.abort()
      if (failure === 'error') killer.emit('error', new Error('mock taskkill failure'))
      killer.emit('close', 1, null)
      await new Promise((resolve) => setTimeout(resolve, 40))
      assert.equal(resolved, false, 'a kill request must not be treated as confirmed exit')
      assert.equal(command.kills, 1)
      command.emit('close', 1, null)
      const result = await pending
      assert.equal(result.pass, false)
      assert.equal(result.aborted, true)
      assert.equal(result.timedOut, false, 'the first termination reason must remain unchanged')
      assert.match(result.output, /无法清理验收进程树/)
      assert.equal(treeKills(), 1)
    }, { platform: 'win32' })
  })
}

test('runCommand reports an unconfirmed exit instead of hanging after cleanup failure', async (t) => {
  const cwd = await tempDir(t)
  await withFakeProcesses(async ({ killer }) => {
    const controller = new AbortController()
    const pending = runCommand('node fixture.mjs', { cwd, signal: controller.signal })
    controller.abort()
    killer.emit('error', new Error('mock taskkill failure'))
    const result = await pending
    assert.equal(result.pass, false)
    assert.match(result.output, /无法清理验收进程树/)
    assert.match(result.output, /强制终止后仍未确认退出/)
    assert.ok(result.durationMs >= 1000 && result.durationMs < 3000)
  }, { platform: 'win32' })
})

for (const closes of [true, false]) {
  test(`runCommand handles fallback kill errors when command ${closes ? 'closes' : 'never closes'}`, async (t) => {
    const cwd = await tempDir(t)
    await withFakeProcesses(async ({ command, killer }) => {
      command.kill = function () {
        this.kills += 1
        this.emit('error', new Error('mock kill EPERM'))
        return false
      }
      const controller = new AbortController()
      let resolved = false
      const pending = runCommand('node fixture.mjs', { cwd, signal: controller.signal })
        .then((result) => { resolved = true; return result })
      controller.abort()
      killer.emit('error', new Error('mock taskkill failure'))
      await new Promise((resolve) => setTimeout(resolve, 30))
      assert.equal(resolved, false, 'kill errors must not finish before exit is confirmed')
      if (closes) command.emit('close', 1, null)
      const result = await pending
      assert.equal(result.pass, false)
      assert.equal(command.kills, 1)
      assert.match(result.output, /无法清理验收进程树/)
      assert.match(result.output, /无法终止验收进程.*mock kill EPERM/)
      assert.doesNotMatch(result.output, /无法启动验收命令/)
      if (!closes) assert.match(result.output, /强制终止后仍未确认退出/)
    }, { platform: 'win32' })
  })
}

test('runCommand kills the whole POSIX process group on abort', async (t) => {
  const cwd = await tempDir(t)
  await withFakeProcesses(async ({ command, killCalls, spawnCalls, treeKills }) => {
    const controller = new AbortController()
    let resolved = false
    const pending = runCommand('node fixture.mjs', { cwd, signal: controller.signal })
      .then((result) => { resolved = true; return result })
    controller.abort()
    assert.deepEqual(killCalls, [{ pid: -12345, signal: 'SIGKILL' }])
    assert.equal(treeKills(), 0, 'POSIX must not call taskkill')
    const commandSpawn = spawnCalls.find((call) => call.executable === 'node fixture.mjs')
    assert.equal(commandSpawn.options.shell, true)
    assert.equal(commandSpawn.options.detached, true, 'the shell must lead its own process group')
    await new Promise((resolve) => setTimeout(resolve, 30))
    assert.equal(resolved, false, 'a group signal is not an exit confirmation')
    command.emit('close', null, 'SIGKILL')
    const result = await pending
    assert.equal(result.pass, false)
    assert.equal(result.aborted, true)
    assert.equal(result.signal, 'SIGKILL')
    assert.doesNotMatch(result.output, /无法清理验收进程树/)
  }, { platform: 'linux' })
})

test('runCommand treats an already-gone POSIX process group as cleaned up', async (t) => {
  const cwd = await tempDir(t)
  await withFakeProcesses(async ({ command, treeKills }) => {
    const controller = new AbortController()
    const pending = runCommand('node fixture.mjs', { cwd, signal: controller.signal })
    controller.abort()
    command.emit('close', null, 'SIGKILL')
    const result = await pending
    assert.equal(result.pass, false)
    assert.equal(result.aborted, true)
    assert.equal(command.kills, 0, 'ESRCH needs no fallback kill')
    assert.doesNotMatch(result.output, /无法清理验收进程树/)
    assert.equal(treeKills(), 0)
  }, {
    platform: 'linux',
    killImpl() {
      const error = new Error('kill ESRCH')
      error.code = 'ESRCH'
      throw error
    },
  })
})

test('runCommand reports a POSIX process-group kill failure', async (t) => {
  const cwd = await tempDir(t)
  await withFakeProcesses(async ({ command, treeKills }) => {
    const controller = new AbortController()
    const pending = runCommand('node fixture.mjs', { cwd, signal: controller.signal })
    controller.abort()
    command.emit('close', null, 'SIGKILL')
    const result = await pending
    assert.equal(result.pass, false)
    assert.equal(result.aborted, true)
    assert.equal(command.kills, 1, 'the main process is the last-resort fallback')
    assert.match(result.output, /无法清理验收进程树/)
    assert.match(result.output, /mock group EPERM/)
    assert.equal(treeKills(), 0)
  }, {
    platform: 'linux',
    killImpl() {
      const error = new Error('mock group EPERM')
      error.code = 'EPERM'
      throw error
    },
  })
})

test('runCommand still settles spawn failure after abort before a PID exists', async (t) => {
  const cwd = await tempDir(t)
  await withFakeProcesses(async ({ command, treeKills }) => {
    command.pid = undefined
    const controller = new AbortController()
    const pending = runCommand('node fixture.mjs', { cwd, signal: controller.signal })
    controller.abort()
    command.emit('error', new Error('mock spawn ENOENT'))
    const result = await pending
    assert.equal(result.pass, false)
    assert.equal(result.aborted, true)
    assert.match(result.output, /无法启动验收命令.*mock spawn ENOENT/)
    assert.equal(treeKills(), 0)
  }, { platform: 'win32' })
})
