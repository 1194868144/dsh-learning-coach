/**
 * Acceptance-command execution for `dsh-learning-coach`.
 *
 * Commands run through the host shell (`cmd.exe` on Windows, `/bin/sh` on
 * Linux) because practice projects use `npm`/`pnpm` shims. The allowlist
 * rejects obvious shell composition, but
 * allowlisted runtimes can execute arbitrary code. This is not a sandbox:
 * run only trusted learning plans and acceptance scripts.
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

import { assertSupportedPlatform } from './platform.js'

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
  assertSupportedPlatform()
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
    let terminationError = ''
    let terminationRequested = false
    /** @type {Promise<void> | undefined} */
    let termination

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
    /** @type {NodeJS.Timeout | undefined} */
    let terminationFallback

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
      if (terminationFallback) clearTimeout(terminationFallback)
      if (signal) signal.removeEventListener('abort', onAbort)
      Promise.resolve(termination)
        .then(() => readTail(captureFile, captureLimit))
        .then((captured) => {
          const raw = `${spawnError ? `[无法启动验收命令] ${spawnError}\n` : ''}${captured}`
          const clean = stripAnsi(raw).trim()
          const tail = clean.length > tailChars
            ? `…（输出前部已截断）\n${clean.slice(-tailChars)}`
            : clean
          const output = [terminationError, tail].filter(Boolean).join('\n')
          return cleanup().then(() => ({
            pass: !timedOut && !aborted && !spawnError && !terminationError && exitCode === 0,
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
      if (!child?.pid || terminationRequested) return
      terminationRequested = true
      termination = new Promise((resolveTermination) => {
        let completed = false
        const complete = (error = '') => {
          if (completed) return
          completed = true
          if (error) {
            terminationError = `[无法清理验收进程树] ${error}`
            try {
              child.kill('SIGKILL')
            } catch (killError) {
              terminationError += `\n[无法终止验收进程] ${killError.message}`
            }
          }
          resolveTermination()
        }
        try {
          if (process.platform === 'win32') {
            const killer = spawn('taskkill', ['/pid', String(child.pid), '/T', '/F'], {
              windowsHide: true,
              stdio: 'ignore',
              timeout: 5000,
            })
            killer.once('error', (error) => complete(error.message))
            killer.once('close', (code, closeSignal) => {
              complete(code === 0 ? '' : `taskkill 退出码 ${code}（signal=${closeSignal ?? 'none'}）`)
            })
          } else {
            // The command was spawned detached, so its pid is also the process
            // group id; a negative pid reaches the shell and every descendant.
            try {
              process.kill(-child.pid, 'SIGKILL')
              complete()
            } catch (error) {
              // ESRCH means the group already exited: nothing left to clean.
              complete(error.code === 'ESRCH' ? '' : error.message)
            }
          }
        } catch (error) {
          complete(error.message)
        }
      })
      // A kill request is not an exit confirmation. Wait for child.close after
      // the fallback kill, but report an explicit failure if exit never arrives.
      termination.then(() => {
        if (!terminationError || settled) return
        terminationFallback = setTimeout(() => {
          terminationError += '\n[验收主进程在强制终止后仍未确认退出]'
          finish(child.exitCode, child.signalCode)
        }, 1000)
      })
    }

    const onAbort = () => {
      if (settled || terminationRequested) return
      aborted = true
      if (timer) clearTimeout(timer)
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
        // On POSIX, a detached child leads its own process group so a timeout
        // or abort can signal the shell and all descendants together.
        detached: process.platform !== 'win32',
        windowsHide: true,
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
      if (settled || terminationRequested) return
      timedOut = true
      killTree()
    }, timeoutMs)
    if (signal) signal.addEventListener('abort', onAbort, { once: true })

    child.on('error', (error) => {
      if (terminationRequested) {
        terminationError += `\n[无法终止验收进程] ${error.message}`
        return
      }
      spawnError = error.message
      finish(null, null)
    })
    child.on('close', finish)
  })
}
