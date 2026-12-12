import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { gzipSync } from 'node:zlib'
import test from 'node:test'
import {
  PACKAGE_NAME, archiveContents, compareVersions, ensureGitHubRelease, helpText,
  matchesIntegrity, publicationPlan, publishToNpm, readPublishedArchive,
  readRegistryVersion, validateManifest, validatePack, validateReleaseState, versionFromTag, waitForPublication,
} from '../.github/scripts/release.mjs'

const integrity = (bytes) => `sha512-${createHash('sha512').update(bytes).digest('base64')}`
const state = { name: PACKAGE_NAME, version: '0.13.4', tag: 'v0.13.4', commit: 'a'.repeat(40), tarball: 'package.tgz' }
const response = (status, value) => ({ status, ok: status >= 200 && status < 300, json: async () => value })
const metadata = (bytes, version = state.version) => ({ version, dist: { integrity: integrity(bytes),
  tarball: `https://registry.npmjs.org/${PACKAGE_NAME}/-/${PACKAGE_NAME}-${version}.tgz` } })
const requiredFiles = ['package.json', 'README.md', 'LICENSE', 'cordis.patch.yml', 'icon.svg',
  'lib/index.js', 'lib/client.js', 'locale/en.json', 'locale/zh.json', 'skills/learning-coach.md']

// Minimal USTAR fixtures: metadata/order deliberately differ while file bytes stay the same.
function archive(entries, timestamp = 0) {
  const blocks = []
  for (const { name, value = '', type = '0' } of entries) {
    const bytes = Buffer.from(value)
    const header = Buffer.alloc(512)
    header.write(name)
    const octal = (number, offset, length) => header.write(`${number.toString(8).padStart(length - 1, '0')}\0`, offset)
    octal(0o644, 100, 8)
    octal(0, 108, 8)
    octal(0, 116, 8)
    octal(bytes.length, 124, 12)
    octal(timestamp, 136, 12)
    header.fill(32, 148, 156)
    header.write(type, 156)
    header.write('ustar\0', 257)
    const sum = header.reduce((total, byte) => total + byte, 0)
    header.write(`${sum.toString(8).padStart(6, '0')}\0 `, 148)
    blocks.push(header, bytes, Buffer.alloc((512 - bytes.length % 512) % 512))
  }
  return gzipSync(Buffer.concat([...blocks, Buffer.alloc(1024)]))
}

const entries = [
  { name: 'package/package.json', value: '{"name":"dsh-learning-coach"}' },
  { name: 'package/lib/index.js', value: 'export function apply() {}\n' },
]

function paxRecord(key, value) {
  const body = `${key}=${value}\n`
  let length = Buffer.byteLength(body) + 2
  while (length !== Buffer.byteLength(`${length} ${body}`)) length = Buffer.byteLength(`${length} ${body}`)
  return `${length} ${body}`
}

test('release accepts only stable version tags and checks the manifest', () => {
  assert.equal(versionFromTag('v0.13.4'), '0.13.4')
  for (const tag of ['main', '0.13.4', 'v01.2.3', 'v1.2.3-beta.1', 'v1.2.3\n', 'v1.2.3;echo x', undefined]) {
    assert.throws(() => versionFromTag(tag))
  }
  const manifest = { name: PACKAGE_NAME, version: state.version, os: ['win32', 'linux'] }
  assert.equal(validateManifest(manifest, state.tag), state.version)
  assert.throws(() => validateManifest({ ...manifest, version: '0.13.3' }, state.tag), /版本必须一致/)
  assert.throws(() => validateManifest({ ...manifest, private: true }, state.tag), /private/)
  assert.throws(() => validateManifest({ ...manifest, os: ['darwin'] }, state.tag), /Windows.*Linux/)
  assert.throws(() => validateManifest({ ...manifest, os: ['win32'] }, state.tag), /Windows.*Linux/)
})

test('release state keeps the manifest platforms so Linux can publish', () => {
  const releaseState = { ...state, os: ['win32', 'linux'] }
  assert.equal(validateReleaseState(releaseState), state.version)
  assert.throws(() => validateReleaseState({ ...releaseState, os: ['win32'] }), /Windows.*Linux/)
  assert.throws(() => validateReleaseState({ ...releaseState, os: undefined }), /缺少 os 字段/)
})

test('release compares versions numerically without rolling latest back', () => {
  assert.equal(compareVersions('0.13.10', '0.13.9'), 1)
  assert.equal(compareVersions('1.0.0', '0.99.99'), 1)
  assert.equal(compareVersions('0.13.4', '0.13.4'), 0)
  assert.equal(compareVersions('0.13.3', '0.13.4'), -1)
  assert.throws(() => compareVersions('0.13.4-beta', '0.13.4'))
  assert.deepEqual(publicationPlan(null, '0.13.3', '0.13.4', Buffer.from('new')), { publish: true, historical: false })
  assert.throws(() => publicationPlan(null, '0.13.5', '0.13.4', Buffer.from('old')), /不自动发布/)
})

test('release rejects missing runtime resources, secrets and test artifacts in the tarball', () => {
  validatePack({ files: requiredFiles.map((path) => ({ path })) })
  assert.throws(() => validatePack({ files: requiredFiles.slice(1).map((path) => ({ path })) }), /缺少必要文件/)
  for (const extra of ['.npmrc', '.env', '.github/workflows/release.yml', 'test/release.test.mjs',
    '.task-artifacts/trace.json', 'lib/.secret', 'lib/../secret', 'lib/debug.log']) {
    assert.throws(() => validatePack({ files: [...requiredFiles, extra].map((path) => ({ path })) }), /发布包包含/)
  }
})

test('retry accepts the same payload with different tar metadata and order', () => {
  const local = archive(entries, 1)
  const published = archive([...entries].reverse(), 100)
  assert.notEqual(integrity(local), integrity(published))
  assert.deepEqual(archiveContents(local), archiveContents(published))
  assert.deepEqual(publicationPlan(metadata(published), '0.13.4', state.version, local, published),
    { publish: false, historical: false })
  assert.deepEqual(publicationPlan(metadata(local), '0.13.5', state.version, local),
    { publish: false, historical: true })
  assert.equal(matchesIntegrity(local, integrity(local)), true)
  assert.equal(matchesIntegrity(local, integrity(published)), false)
})

test('retry rejects a same-version package with changed, missing or extra files', () => {
  const local = archive(entries)
  for (const changed of [entries.slice(1), [...entries, { name: 'package/extra.js', value: 'extra' }],
    [entries[0], { ...entries[1], value: 'changed' }]]) {
    const remote = archive(changed)
    assert.throws(() => publicationPlan(metadata(remote), state.version, state.version, local, remote), /文件内容不同/)
  }
  assert.throws(() => publicationPlan(metadata(Buffer.from('wrong')), state.version, state.version, local, local), /校验失败/)
})

test('tar verification refuses paths escaping the package, links and duplicate files', () => {
  for (const dangerous of [
    [{ name: 'package/../secret', value: 'x' }],
    [{ name: 'outside.js', value: 'x' }],
    [{ name: 'package/\\secret', value: 'x' }],
    [{ name: 'package/link', type: '2' }],
    [{ name: 'package/file', type: '1' }],
    [entries[0], entries[0]],
  ]) assert.throws(() => archiveContents(archive(dangerous)))
  assert.throws(() => archiveContents(Buffer.from('not a tarball')))
})

test('tar verification honors PAX paths and rejects an escaping PAX path', () => {
  const longPath = `package/skills/${'长'.repeat(40)}.md`
  const packed = archive([
    { name: 'PaxHeader/file', type: 'x', value: paxRecord('path', longPath) },
    { name: 'package/short.md', value: 'content' },
  ])
  assert.equal(archiveContents(packed)[0][0], longPath.slice('package/'.length))
  assert.throws(() => archiveContents(archive([
    { name: 'PaxHeader/file', type: 'x', value: paxRecord('path', '../escape') }, entries[0],
  ])), /越界路径/)
})

test('public registry reads distinguish absence from permissions, rate limit and server errors', async () => {
  assert.equal(await readRegistryVersion(PACKAGE_NAME, state.version, async (_url, options) => {
    assert.equal(options.headers.authorization, undefined)
    return response(404)
  }), null)
  for (const status of [401, 403, 429, 500]) {
    await assert.rejects(() => readRegistryVersion(PACKAGE_NAME, state.version, async () => response(status)), new RegExp(`HTTP ${status}`))
  }
})

test('archive verification downloads only public npm tarballs and validates integrity', async () => {
  const bytes = archive(entries)
  assert.deepEqual(await readPublishedArchive(metadata(bytes), async (_url, options) => {
    assert.equal(options.headers, undefined)
    return { ok: true, body: [bytes] }
  }), bytes)
  await assert.rejects(() => readPublishedArchive({ dist: { tarball: 'https://example.com/package.tgz' } }), /官方仓库/)
  await assert.rejects(() => readPublishedArchive(metadata(bytes), async () => ({ ok: true, body: [Buffer.from('bad')] })), /校验失败/)
})

test('publication waits for both an explicit version and the latest label', async () => {
  const bytes = archive(entries)
  let clock = 0
  let attempts = 0
  const result = await waitForPublication({ ...state, bytes, now: () => clock, intervalMs: 1, timeoutMs: 10,
    sleep: async (ms) => { clock += ms }, log() {},
    readVersion: async (_name, version) => {
      if (version !== 'latest') { attempts += 1; return attempts === 1 ? null : metadata(bytes) }
      return { version: attempts < 3 ? '0.13.3' : state.version }
    },
  })
  assert.equal(attempts, 3)
  assert.deepEqual(result, { latest: true, currentLatest: state.version })
})

test('publication times out without declaring success and permits an existing historical version', async () => {
  const bytes = archive(entries)
  let clock = 0
  await assert.rejects(() => waitForPublication({ ...state, bytes, now: () => clock, timeoutMs: 3, intervalMs: 1,
    sleep: async (ms) => { clock += ms }, log() {}, readVersion: async () => null }), /重跑同一次工作流/)
  const result = await waitForPublication({ ...state, bytes,
    readVersion: async (_name, version) => version === 'latest' ? { version: '0.13.5' } : metadata(bytes) })
  assert.equal(result.latest, false)
  assert.equal(result.currentLatest, '0.13.5')
})

test('missing or expired npm token produces a retryable error before publication', async () => {
  const bytes = archive(entries)
  const base = { state, bytes, readVersion: async (_name, version) => version === 'latest' ? { version: '0.13.3' } : null, log() {} }
  await assert.rejects(() => publishToNpm({ ...base, runNpm() { assert.fail('must not run npm without a token') } }), /缺少 NPM_TOKEN/)
  for (const code of ['E401', 'E403']) {
    let commands = 0
    await assert.rejects(() => publishToNpm({ ...base, token: 'fake-token-for-test', runNpm(args) {
      commands += 1
      assert.equal(args[0], 'whoami')
      throw new Error(code)
    } }), /更新 NPM_TOKEN 后重跑/)
    assert.equal(commands, 1)
  }
})

test('new publication sends the packed artifact once then waits, and handles publish-specific 403', async () => {
  const bytes = archive(entries)
  const commands = []
  let waited = false
  const base = { state, bytes, token: 'fake-token-for-test', log() {},
    readVersion: async (_name, version) => version === 'latest' ? { version: '0.13.3' } : null }
  const result = await publishToNpm({ ...base, runNpm(args) { commands.push(args); return 'ok' }, wait: async () => {
    waited = true
    return { latest: true, currentLatest: state.version }
  } })
  assert.deepEqual(commands.map(([name]) => name), ['whoami', 'publish'])
  assert.equal(commands[1][1], state.tarball)
  assert.ok(commands[1].includes('--ignore-scripts'))
  assert.equal(result.published, true)
  assert.equal(waited, true)
  await assert.rejects(() => publishToNpm({ ...base, runNpm(args) {
    if (args[0] === 'publish') throw new Error('E403 bypass 2fa required')
    return 'identity'
  } }), /权限不足/)
})

test('already published matching package needs no npm token to resume the GitHub stage', async () => {
  const bytes = archive(entries)
  const result = await publishToNpm({ state, bytes,
    readVersion: async (_name, version) => version === 'latest' ? { version: '0.13.5' } : metadata(bytes),
    runNpm() { assert.fail('must not upload the same package twice or move latest') }, log() {} })
  assert.equal(result.published, false)
  assert.equal(result.latest, false)
})

test('an existing GitHub Release is preserved without editing its body or assets', async () => {
  let requests = 0
  const original = { draft: false, body: 'user release notes', assets: [{ name: 'user.zip' }] }
  const result = await ensureGitHubRelease({ state, repository: 'owner/repo', token: 'fake',
    fetcher: async (_url, options) => {
      requests += 1
      assert.equal(options.method, undefined)
      return response(200, original)
    }, readVersion() { assert.fail('no mutation needed') } })
  assert.equal(requests, 1)
  assert.equal(result.created, false)
  assert.deepEqual(result.release, original)
})

test('GitHub creates only absent Releases and does not mark an old retry latest', async () => {
  for (const latest of [state.version, '0.13.5']) {
    const requests = []
    const result = await ensureGitHubRelease({ state, repository: 'owner/repo', token: 'fake',
      readVersion: async () => ({ version: latest }),
      fetcher: async (_url, options) => {
        requests.push(options)
        return requests.length === 1 ? response(404) : response(201, { html_url: 'https://example.com/release' })
      } })
    assert.equal(result.created, true)
    const body = JSON.parse(requests[1].body)
    assert.equal(body.tag_name, state.tag)
    assert.equal(body.target_commitish, state.commit)
    assert.equal(body.make_latest, latest === state.version ? 'true' : 'false')
    assert.match(body.body, /Windows 或 Linux 的 DSH Host/)
  }
  await assert.rejects(() => ensureGitHubRelease({ state, repository: 'owner/repo', token: 'fake',
    fetcher: async () => response(403) }), /HTTP 403/)
})

test('token help includes a permanent replacement link and rerun instructions without token values', () => {
  const help = helpText('1194868144/dsh-learning-coach')
  assert.match(help, /https:\/\/github.com\/1194868144\/dsh-learning-coach\/settings\/secrets\/actions/)
  assert.match(help, /NPM_TOKEN/)
  assert.match(help, /Bypass two-factor authentication/)
  assert.match(help, /Re-run all jobs/)
  assert.doesNotMatch(help, /fake-token-for-test/)
})

test('release workflow gates on both platforms before it publishes', async () => {
  const workflow = await readFile(new URL('../.github/workflows/release.yml', import.meta.url), 'utf8')
  // The publish job must wait for a test job that runs on both platforms: the
  // Windows-only gate this workflow used to have could not catch a Linux-only
  // failure, so a tag could publish code that CI would have rejected.
  assert.match(workflow, /needs: test/)
  assert.match(workflow, /windows-latest/)
  assert.match(workflow, /ubuntu-latest/)
  assert.match(workflow, /matrix/)
  assert.match(workflow, /npm\.cmd/)
})