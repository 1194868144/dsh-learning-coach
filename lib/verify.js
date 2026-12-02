/**
 * Acceptance-command execution for `dsh-learning-coach`.
 *
 * Commands run through the platform shell because practice projects use
 * `npm`/`pnpm` shims. A small allowlist plus a ban on shell chaining keeps a
 * plan or a prompt-injected exercise from turning verification into arbitrary
 * shell execution.
 *
 * Output is redirected to a temporary file rather than piped: some sandboxes
 * deny pipe creation for nested processes, and a file also avoids pipe-buffer
 * deadlocks on chatty test runners.
 *
 * @module dsh-learning-coach/verify
 */

import { spawn } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import { closeSync, openSync, promises as fs } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'

/** Runners accepted by default. Paths and `.cmd`/`.exe` suffixes are stripped. */
export const DEFAULT_ALLOW = [
  'npm',
  'pnpm',
  'yarn',
  'bun',
  'npx',
  'node',
  'deno',
  'go',
  'cargo',
  'rustc',
  'python',
  'python3',
  'py',
  'pytest',
  'mvn',
  'mvnw',
  'gradle',
  'gradlew',
  'java',
  'javac',
  'kotlin',
  'kotlinc',
  'scala',
  'sbt',
  'dotnet',
  'gcc',
  'g++',
  'clang',
  'clang++',
  'make',
  'cmake',
  'ruby',
  'php',
  'swift',
  'elixir',
  'mix',
  'lua',
  'rscript',
  'r',
  'julia',
]

const ANSI = /\u001b\[[0-9;?]*[ -/]*[@-~]/g
const CAPTURE_LIMIT = 200_000

/**
 * Check one command against the runner allowlist and shell-injection ban.
 * @param {string} command
 * @param {readonly string[]} allow
 * @returns {{ok: true, runner: string} | {ok: false, reason: string}}
 */
export function commandAllowed(command, allow = DEFAULT_ALLOW) {
  const trimmed = String(command ?? '').trim()
  if (trimmed === '') return { ok: false, reason: '验收命令为空' }
  // Ignore metacharacters inside quoted arguments; reject them elsewhere.
  const withoutQuoted = trimmed.replace(/"[^"]*"|'[^']*'/g, '""')
  if (/[\r\n]/.test(withoutQuoted)) {
    return { ok: false, reason: '验收命令不能包含换行；需要多步请写进 package.json 或脚本文件' }
  }
  if (/[;&|<>`]|\$\(/.test(withoutQuoted)) {
    return {
      ok: false,
      reason: '验收命令不允许 shell 连接、重定向或命令替换（; & | < > ` $(）；需要多步请写进 package.json 或脚本文件',
    }
  }
  const first = (() => {
    const head = trimmed[0]
    if (head === '"' || head === "'") {
      const end = trimmed.indexOf(head, 1)
      return end === -1 ? trimmed : trimmed.slice(1, end)
    }
    return trimmed.split(/\s+/)[0]
  })()
  const runner = first.split(/[\\/]/).pop().toLowerCase().replace(/\.(exe|cmd|bat|ps1)$/, '')
  const names = new Set(allow.map((name) => String(name).trim().toLowerCase()))
  if (!names.has(runner)) {
    return { ok: false, reason: `命令 "${runner}" 不在验收白名单内（${[...names].join(', ')}）` }
  }
  return { ok: true, runner }
}

/** @param {string} text */
function stripAnsi(text) {
  return text.replace(ANSI, '')
}

/**
 * Read at most the last `limit` bytes of a capture file.
 * @param {string} file
 * @param {number} limit
 * @returns {Promise<string>}
 */
async function readTail(file, limit) {
  let handle
  try {
    handle = await fs.open(file, 'r')
    const { size } = await handle.stat()
    const start = Math.max(0, size - limit)
    const length = size - start
    if (length === 0) return ''
    const buffer = Buffer.alloc(length)
    await handle.read(buffer, 0, length, start)
    return buffer.toString('utf8')
  } catch {
    return ''
  } finally {
    await handle?.close().catch(() => {})
  }
}

/**
 * Run one acceptance command and capture a bounded tail of its output.
 * @param {string} command
 * @param {{
 *   cwd: string,
 *   timeoutMs?: number,
 *   tailChars?: number,
 *   signal?: AbortSignal,
 *   env?: Record<string, string>,
 * }} options
 * @returns {Promise<{
 *   pass: boolean, exitCode: number | null, signal: string | null,
 *   timedOut: boolean, aborted: boolean, durationMs: number, output: string,
 * }>}
 */
export function runCommand(command, options) {
  const {
    cwd,
    timeoutMs = 120_000,
    tailChars = 12_000,
    signal,
    env = {},
    captureLimit = CAPTURE_LIMIT,
  } = options
  return new Promise((resolve) => {
    const startedAt = Date.now()
    let settled = false
    let timedOut = false
    let aborted = false
    let spawnError = ''

    const captureFile = path.join(
      tmpdir(),
      `dsh-learning-verify-${process.pid}-${randomBytes(6).toString('hex')}.log`,
    )

    let fd
    try {
      fd = openSync(captureFile, 'w')
    } catch (error) {
      resolve({
        pass: false,
        exitCode: null,
        signal: null,
        timedOut: false,
        aborted: false,
        durationMs: 0,
        output: `[无法创建验收输出文件] ${error.message}`,
      })
      return
    }

    /** @type {import('node:child_process').ChildProcess | undefined} */
    let child
    /** @type {NodeJS.Timeout | undefined} */
    let timer

    const cleanup = async () => {
      if (fd !== undefined) {
        try {
          closeSync(fd)
        } catch {
          // The descriptor may already be closed after a successful spawn.
        }
        fd = undefined
      }
      await fs.rm(captureFile, { force: true }).catch(() => {})
    }

    const finish = (exitCode, closeSignal) => {
      if (settled) return
      settled = true
      if (timer) clearTimeout(timer)
      if (signal) signal.removeEventListener('abort', onAbort)
      readTail(captureFile, captureLimit)
        .then((captured) => {
          const raw = `${spawnError ? `[无法启动验收命令] ${spawnError}\n` : ''}${captured}`
          const clean = stripAnsi(raw).trim()
          const output = clean.length > tailChars
            ? `…（输出前部已截断）\n${clean.slice(-tailChars)}`
            : clean
          return cleanup().then(() => ({
            pass: !timedOut && !aborted && !spawnError && exitCode === 0,
            exitCode: Number.isInteger(exitCode) ? exitCode : null,
            signal: closeSignal ?? null,
            timedOut,
            aborted,
            durationMs: Date.now() - startedAt,
            output,
          }))
        })
        .then(resolve, (error) => {
          resolve({
            pass: false,
            exitCode: Number.isInteger(exitCode) ? exitCode : null,
            signal: closeSignal ?? null,
            timedOut,
            aborted,
            durationMs: Date.now() - startedAt,
            output: `[读取验收输出失败] ${error.message}`,
          })
        })
    }

    const killTree = () => {
      if (!child?.pid) return
      if (process.platform === 'win32') {
        try {
          spawn('taskkill', ['/pid', String(child.pid), '/T', '/F'], {
            windowsHide: true,
            stdio: 'ignore',
          }).on('error', () => {})
        } catch {
          // Fall through to the direct kill below.
        }
      } else if (detachedPosix) {
        // POSIX: spawn a detached process group and signal -pid so that
        // grandchildren spawned by `sh -c "node a && node b"` die together.
        // Without this the parent sh dies but children keep running and hold
        // ports / files until the next timeout sweeps.
        try {
          process.kill(-child.pid, 'SIGTERM')
        } catch { /* group may already be gone */ }
      }
      try {
        child.kill('SIGKILL')
      } catch {
        // The child may already be gone.
      }
    }

    const onAbort = () => {
      aborted = true
      killTree()
    }

    if (signal?.aborted) {
      aborted = true
      cleanup().then(() => {
        resolve({
          pass: false,
          exitCode: null,
          signal: null,
          timedOut: false,
          aborted: true,
          durationMs: 0,
          output: '[验收已中止]',
        })
      })
      return
    }

    try {
      child = spawn(command, {
        cwd,
        shell: true,
        windowsHide: true,
        detached: process.platform !== 'win32',
        env: {
          ...process.env,
          CI: '1',
          NO_COLOR: '1',
          FORCE_COLOR: '0',
          ...env,
        },
        stdio: ['ignore', fd, fd],
      })
    } catch (error) {
      spawnError = error.message
      finish(null, null)
      return
    }

    // The child owns its duplicated handles now; release the parent copy.
    try {
      closeSync(fd)
    } catch {
      // Ignore a double close.
    }
    fd = undefined

    timer = setTimeout(() => {
      timedOut = true
      killTree()
    }, timeoutMs)
    if (signal) signal.addEventListener('abort', onAbort, { once: true })

    child.on('error', (error) => {
      spawnError = error.message
      finish(null, null)
    })
    child.on('close', finish)
  })
}
