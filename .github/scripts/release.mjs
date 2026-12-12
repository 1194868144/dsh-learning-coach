import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { spawnSync } from 'node:child_process'
import { appendFile, mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { gunzipSync } from 'node:zlib'

export const REGISTRY = 'https://registry.npmjs.org'
export const PACKAGE_NAME = 'dsh-learning-coach'
const stableVersion = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?![\s\S])/

export function versionFromTag(tag) {
  if (typeof tag !== 'string' || !tag.startsWith('v') || !stableVersion.test(tag.slice(1))) {
    throw new Error('发布标签必须是 v加正式版本号，例如 v0.13.4；不接受分支名或预发布版本。')
  }
  return tag.slice(1)
}

export function compareVersions(left, right) {
  if (!stableVersion.test(left) || !stableVersion.test(right)) {
    throw new Error(`无法比较正式版本：${left} / ${right}`)
  }
  const a = left.split('.').map(BigInt)
  const b = right.split('.').map(BigInt)
  for (let index = 0; index < a.length; index += 1) {
    if (a[index] !== b[index]) return a[index] > b[index] ? 1 : -1
  }
  return 0
}

export function validateManifest(manifest, tag) {
  const version = versionFromTag(tag)
  assert.equal(manifest.name, PACKAGE_NAME, '包名必须为 dsh-learning-coach')
  assert.equal(manifest.version, version, 'Git 标签与 package.json 的版本必须一致')
  assert.notEqual(manifest.private, true, 'private 包不能发布')
  assert.deepEqual(manifest.os, ['win32', 'linux'], '本插件只支持 Windows（win32）和 Linux（linux）')
  return version
}

export function validateReleaseState(state) {
  assert.ok(Array.isArray(state?.os), '发布状态缺少 os 字段')
  return validateManifest({ name: state.name, version: state.version, os: state.os }, state.tag)
}

export function validatePack(pack) {
  const files = new Set(pack.files.map(({ path: file }) => file))
  for (const required of ['package.json', 'README.md', 'LICENSE', 'cordis.patch.yml', 'icon.svg',
    'lib/index.js', 'lib/client.js', 'locale/en.json', 'locale/zh.json', 'skills/learning-coach.md']) {
    assert.ok(files.has(required), `发布包缺少必要文件：${required}`)
  }
  for (const file of files) {
    assert.ok(/^(?:lib\/|locale\/|skills\/|package\.json$|README\.md$|LICENSE$|cordis\.patch\.yml$|icon\.svg$)/.test(file),
      `发布包包含意外文件：${file}`)
    assert.ok(!file.split('/').some((part) => part === '..' || part.startsWith('.')),
      `发布包包含隐藏文件或越界路径：${file}`)
    assert.ok(!/\.(?:tgz|log)$/i.test(file), `发布包包含验证产物：${file}`)
  }
}

export function matchesIntegrity(bytes, integrity) {
  if (typeof integrity !== 'string') return false
  return integrity.split(/\s+/).some((entry) => {
    const match = /^(sha512|sha384|sha256|sha1)-([A-Za-z0-9+/=]+)$/.exec(entry)
    return match && createHash(match[1]).update(bytes).digest('base64') === match[2]
  })
}

function tarNumber(bytes) {
  const value = bytes.toString('ascii').replace(/\0.*$/, '').trim()
  assert.match(value || '0', /^[0-7]+$/, '不支持的 tar 数值')
  return parseInt(value || '0', 8)
}

function paxFields(bytes) {
  const fields = {}
  for (let offset = 0; offset < bytes.length;) {
    const space = bytes.indexOf(32, offset)
    assert.ok(space > offset, '无效的 tar PAX 记录')
    const length = Number(bytes.subarray(offset, space).toString('ascii'))
    assert.ok(Number.isSafeInteger(length) && length > space - offset + 1 && offset + length <= bytes.length,
      '无效的 tar PAX 长度')
    const record = bytes.subarray(space + 1, offset + length - 1).toString('utf8')
    const equals = record.indexOf('=')
    assert.ok(equals > 0, '无效的 tar PAX 字段')
    fields[record.slice(0, equals)] = record.slice(equals + 1)
    offset += length
  }
  return fields
}

export function archiveContents(bytes) {
  // Compare paths and file bytes, not gzip timestamps or tar ownership/order.
  // Nothing is extracted to disk; links, duplicate names and escaping paths are rejected.
  const tar = gunzipSync(bytes, { maxOutputLength: 32 * 1024 * 1024 })
  const files = new Map()
  let pax = {}
  let offset = 0
  while (offset + 512 <= tar.length) {
    const header = tar.subarray(offset, offset + 512)
    if (header.every((byte) => byte === 0)) {
      assert.ok(tar.subarray(offset).every((byte) => byte === 0), 'tar 结束标记后存在意外内容')
      break
    }
    let checksum = 0
    for (let index = 0; index < 512; index += 1) checksum += index >= 148 && index < 156 ? 32 : header[index]
    assert.equal(checksum, tarNumber(header.subarray(148, 156)), 'tar 头校验失败')
    const text = (start, end) => header.subarray(start, end).toString('utf8').replace(/\0.*$/, '')
    const type = text(156, 157)
    let size = tarNumber(header.subarray(124, 136))
    if (type !== 'x' && type !== 'g' && pax.size !== undefined) size = Number(pax.size)
    assert.ok(Number.isSafeInteger(size) && size >= 0 && offset + 512 + size <= tar.length, 'tar 文件长度越界')
    const contents = tar.subarray(offset + 512, offset + 512 + size)
    offset += 512 + Math.ceil(size / 512) * 512
    if (type === 'x' || type === 'g') {
      const fields = paxFields(contents)
      if (type === 'g') assert.ok(!fields.path && !fields.size, '不支持改变路径或大小的全局 PAX 字段')
      else pax = fields
      continue
    }
    const prefix = text(345, 500)
    const filename = pax.path || `${prefix ? `${prefix}/` : ''}${text(0, 100)}`
    pax = {}
    assert.ok(filename.startsWith('package/') && !filename.includes('\\') &&
      !filename.split('/').some((part) => part === '..' || part === '.'), 'tar 包含越界路径')
    if (type === '5') continue
    assert.ok(type === '' || type === '0', 'tar 包含链接或不支持的条目')
    const relative = filename.slice('package/'.length)
    assert.ok(relative && !relative.includes('//') && !relative.startsWith('/'), 'tar 文件路径无效')
    assert.ok(!files.has(relative), 'tar 包含重复文件')
    files.set(relative, createHash('sha256').update(contents).digest('hex'))
  }
  assert.ok(files.size > 0, 'tar 包中没有文件')
  assert.ok(offset <= tar.length, 'tar 包被截断')
  return [...files].sort(([a], [b]) => a.localeCompare(b, 'en'))
}

export function publicationPlan(existing, latest, version, bytes, publishedBytes) {
  if (existing) {
    assert.equal(existing.version, version, 'npm 返回的版本与目标版本不一致')
    if (!matchesIntegrity(bytes, existing.dist?.integrity)) {
      assert.ok(publishedBytes && matchesIntegrity(publishedBytes, existing.dist?.integrity),
        '已发布包校验失败或未取得原始包，不能安全跳过发布')
      assert.deepEqual(archiveContents(bytes), archiveContents(publishedBytes),
        'npm 上已存在同版本，但文件内容不同。有代码变更必须使用新版本，不能覆盖旧版。')
    }
    return { publish: false, historical: Boolean(latest && compareVersions(latest, version) > 0) }
  }
  if (latest && compareVersions(latest, version) >= 0) {
    throw new Error(`npm latest 已是 ${latest}，不自动发布 ${version} 或回退 latest；请核实版本与处理状态。`)
  }
  return { publish: true, historical: false }
}

export function helpText(repository) {
  assert.match(repository, /^[\w.-]+\/[\w.-]+$/, '无效的 GitHub 仓库名')
  return `## 发布需要处理\n\n` +
    `若 npm 报 E401、E403、ENEEDAUTH 或令牌过期，请更新仓库 Secret **NPM_TOKEN**：\n\n` +
    `1. [创建 npm 细粒度令牌](https://www.npmjs.com/settings/luckyqiu/tokens)：勾选 **Bypass two-factor authentication**，给 **dsh-learning-coach** 配置 **Read and write (publish and stage)** 权限。\n` +
    `2. [修改本仓库 NPM_TOKEN](https://github.com/${repository}/settings/secrets/actions)：编辑同名 Repository secret；不要把令牌填进版本输入框、源码或日志。\n` +
    `3. 回到本次 Actions 运行，选择 **Re-run all jobs**；更新后的 Secret 会在重跑时使用。\n\n` +
    `若只是 npm 尚未公开版本，稍后重跑同一次运行即可，无需改版本号。已发布版本将校验包内容后跳过重复上传，较新的 latest 不会被旧版重试回退。\n\n` +
    `若包的 Publishing access 设置为 **disallow tokens**，本令牌流程无法发布；请使用支持令牌的发布策略或另行配置 npm trusted publishing。\n`
}

export async function readRegistryVersion(name, version, fetcher = fetch) {
  const response = await fetcher(`${REGISTRY}/${encodeURIComponent(name)}/${encodeURIComponent(version)}`, {
    headers: { accept: 'application/json', 'cache-control': 'no-cache' },
    signal: AbortSignal.timeout(20_000),
  })
  if (response.status === 404) return null
  if (!response.ok) throw new Error(`npm 查询失败：HTTP ${response.status}，${name}@${version}`)
  return response.json()
}

export async function waitForPublication({ name, version, bytes, readVersion = readRegistryVersion,
  sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
  now = Date.now, timeoutMs = 600_000, intervalMs = 15_000, log = console.log }) {
  const deadline = now() + timeoutMs
  while (true) {
    const published = await readVersion(name, version)
    const latest = await readVersion(name, 'latest')
    if (published) {
      assert.ok(matchesIntegrity(bytes, published.dist?.integrity), 'npm 已公开版本的包内容与本次打包结果不同')
      if (latest && compareVersions(latest.version, version) >= 0) {
        return { latest: latest.version === version, currentLatest: latest.version }
      }
    }
    if (now() >= deadline) {
      throw new Error(`npm 已接收发布，但 ${name}@${version} 或 latest 尚未公开更新。请稍后重跑同一次工作流，不要再次升版本。`)
    }
    log(`等待 npm 公开 ${name}@${version} 及 latest；当前 latest：${latest?.version ?? '暂无'}`)
    await sleep(Math.min(intervalMs, deadline - now()))
  }
}

export async function readPublishedArchive(metadata, fetcher = fetch) {
  const url = new URL(metadata.dist?.tarball)
  assert.equal(url.origin, REGISTRY, '只从 npm 官方仓库读取已发布包')
  const response = await fetcher(url, { redirect: 'error', signal: AbortSignal.timeout(30_000) })
  if (!response.ok) throw new Error(`读取已发布包失败：HTTP ${response.status}`)
  const chunks = []
  let size = 0
  for await (const chunk of response.body) {
    size += chunk.length
    assert.ok(size <= 16 * 1024 * 1024, '已发布包超过本插件允许的核验大小')
    chunks.push(chunk)
  }
  const bytes = Buffer.concat(chunks)
  assert.ok(matchesIntegrity(bytes, metadata.dist?.integrity), '已发布包下载内容校验失败')
  return bytes
}

export async function publishToNpm({ state, bytes, token, runNpm, readVersion = readRegistryVersion,
  readArchive = readPublishedArchive, wait = waitForPublication, log = console.log }) {
  const existing = await readVersion(state.name, state.version)
  const latest = await readVersion(state.name, 'latest')
  let publishedBytes
  if (existing && !matchesIntegrity(bytes, existing.dist?.integrity)) {
    publishedBytes = await readArchive(existing)
  }
  const plan = publicationPlan(existing, latest?.version, state.version, bytes, publishedBytes)
  if (plan.publish) {
    assert.ok(token?.trim(), '缺少 NPM_TOKEN。请使用本次运行摘要中的链接添加仓库 Secret。')
    try {
      runNpm(['whoami', '--registry', REGISTRY, '--loglevel=error'])
      log(runNpm(['publish', state.tarball, '--registry', REGISTRY, '--access', 'public', '--tag', 'latest', '--ignore-scripts']))
    } catch (error) {
      throw new Error(`${error.message}\nnpm 发布失败。若令牌失效或权限不足，请更新 NPM_TOKEN 后重跑全部任务；入口见运行摘要。若提示同版本已存在，上次上传可能仍在处理，请等该版本公开后再重跑，保持原版本号。`)
    }
  } else {
    log(`${state.name}@${state.version} 已存在且包内容一致，跳过重复发布。`)
  }
  const visible = await wait({ ...state, bytes: publishedBytes || bytes, readVersion })
  return { ...visible, published: plan.publish }
}

export async function ensureGitHubRelease({ state, repository, token, fetcher = fetch,
  readVersion = readRegistryVersion }) {
  assert.match(repository, /^[\w.-]+\/[\w.-]+$/)
  assert.ok(token, '缺少 GitHub Actions 自动提供的 GH_TOKEN')
  const url = `https://api.github.com/repos/${repository}/releases`
  const headers = { authorization: `Bearer ${token}`, accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28', 'user-agent': 'dsh-learning-coach-release' }
  const existing = await fetcher(`${url}/tags/${encodeURIComponent(state.tag)}`, { headers, signal: AbortSignal.timeout(30_000) })
  if (existing.ok) {
    const release = await existing.json()
    assert.equal(release.draft, false, '同名 GitHub Release 是草稿，请先人工核对，不自动更改')
    return { created: false, release }
  }
  if (existing.status !== 404) throw new Error(`查询 GitHub Release 失败：HTTP ${existing.status}`)
  // Re-read latest so an old retry cannot be marked as the latest GitHub Release.
  const latest = await readVersion(state.name, 'latest')
  const response = await fetcher(url, { method: 'POST', headers: { ...headers, 'content-type': 'application/json' },
    body: JSON.stringify({ tag_name: state.tag, target_commitish: state.commit, name: state.tag,
      generate_release_notes: true, make_latest: latest?.version === state.version ? 'true' : 'false',
      body: `npm 已确认公开：[${state.name}@${state.version}](https://www.npmjs.com/package/${state.name}/v/${state.version})。\n\n安装：\`${state.name}@${state.version}\`\n\n仅支持运行于 Windows 或 Linux 的 DSH Host。` }),
    signal: AbortSignal.timeout(30_000) })
  if (!response.ok) throw new Error(`创建 GitHub Release 失败：HTTP ${response.status}；可重跑原运行，npm 包不会重复上传。`)
  return { created: true, release: await response.json() }
}

function redact(text) {
  let result = String(text)
  for (const value of [process.env.NODE_AUTH_TOKEN, process.env.GH_TOKEN]) {
    if (value) result = result.replaceAll(value, '[REDACTED]')
  }
  return result
}

function run(executable, args, cwd) {
  const result = spawnSync(executable, args, { cwd, encoding: 'utf8', windowsHide: true,
    env: { ...process.env, NPM_CONFIG_LOGS_MAX: '0' }, maxBuffer: 8 * 1024 * 1024 })
  if (result.error || result.status !== 0) {
    throw new Error(redact(`${path.basename(executable)} ${args[0] ?? ''} 失败\n${result.error?.message ?? ''}\n${result.stdout ?? ''}\n${result.stderr ?? ''}`))
  }
  if (result.stderr) console.log(redact(result.stderr.trim()))
  return result.stdout.trim()
}

function npm(args, cwd) {
  // setup-node on Windows installs npm beside node.exe; never invoke npm.cmd through a shell.
  const npmCli = process.env.npm_execpath || path.join(path.dirname(process.execPath), 'node_modules/npm/bin/npm-cli.js')
  return run(process.execPath, [npmCli, ...args, '--logs-max=0'], cwd)
}

async function output(name, value) {
  if (process.env.GITHUB_OUTPUT) await appendFile(process.env.GITHUB_OUTPUT, `${name}=${value}\n`)
}

async function summary(text) {
  if (process.env.GITHUB_STEP_SUMMARY) await appendFile(process.env.GITHUB_STEP_SUMMARY, `${text}\n`)
  console.log(text)
}

async function readState(artifacts) {
  return JSON.parse(await readFile(path.join(artifacts, 'release-state.json'), 'utf8'))
}

async function main(command) {
  const tag = process.env.RELEASE_TAG
  const source = path.resolve(process.env.RELEASE_SOURCE_DIR || '.')
  const artifacts = path.resolve(process.env.RELEASE_ARTIFACT_DIR || '.task-artifacts/release')
  const repository = process.env.GITHUB_REPOSITORY
  if (command === 'validate-tag') {
    versionFromTag(tag)
    await output('tag', tag)
    return
  }
  if (command === 'failure-help') {
    await summary(helpText(repository))
    return
  }
  if (command === 'prepare') {
    const manifest = JSON.parse(await readFile(path.join(source, 'package.json'), 'utf8'))
    const version = validateManifest(manifest, tag)
    await mkdir(artifacts, { recursive: true })
    const packed = JSON.parse(npm(['pack', '--json', '--ignore-scripts', '--pack-destination', artifacts], source))
    assert.equal(packed.length, 1, '每次发布只允许打包一个包')
    const pack = packed[0]
    assert.equal(pack.version, version)
    assert.equal(pack.name, PACKAGE_NAME)
    validatePack(pack)
    assert.equal(path.basename(pack.filename), pack.filename, '不接受越界包文件名')
    const commit = run('git', ['rev-parse', 'HEAD'], source)
    assert.match(commit, /^[a-f\d]{40}$/)
    const state = { name: manifest.name, version, tag, commit, filename: pack.filename, os: manifest.os }
    await writeFile(path.join(artifacts, 'release-state.json'), `${JSON.stringify(state, null, 2)}\n`)
    await writeFile(path.join(artifacts, 'pack-list.json'), `${JSON.stringify(pack, null, 2)}\n`)
    await output('version', version)
    await summary(`## 发布预检通过\n\n- 标签：${tag}\n- 提交：${commit}\n- 包：${manifest.name}@${version}\n- 打包：${pack.entryCount} 个文件，${pack.size} 字节\n- 令牌更新入口：[NPM_TOKEN](https://github.com/${repository}/settings/secrets/actions)\n`)
    return
  }
  const state = await readState(artifacts)
  validateReleaseState(state)
  const bytes = await readFile(path.join(artifacts, state.filename))
  if (command === 'publish') {
    const result = await publishToNpm({ state: { ...state, tarball: path.join(artifacts, state.filename) },
      bytes, token: process.env.NODE_AUTH_TOKEN, runNpm: (args) => npm(args, source) })
    await output('latest', String(result.latest))
    await summary(`## npm 已确认公开\n\n- [${state.name}@${state.version}](https://www.npmjs.com/package/${state.name}/v/${state.version})\n- 当前 latest：${result.currentLatest}\n- ${result.published ? '本次已提交发布并确认公开。' : '同版本包内容校验通过，已跳过重复上传。'}\n`)
    return
  }
  if (command === 'github') {
    const { created, release } = await ensureGitHubRelease({ state, repository, token: process.env.GH_TOKEN })
    await summary(created
      ? `## GitHub 与 npm 发布完成\n\n- [GitHub Release ${state.tag}](${release.html_url})\n- [npm ${state.name}@${state.version}](https://www.npmjs.com/package/${state.name}/v/${state.version})\n`
      : `## GitHub Release 已存在\n\n[${state.tag}](${release.html_url})；保留原有说明与附件。\n`)
    return
  }
  throw new Error(`未知发布子命令：${command}`)
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv[2]).catch((error) => {
    console.error(redact(error.stack || error.message))
    process.exitCode = 1
  })
}
