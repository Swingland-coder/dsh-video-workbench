// 路径安全与引擎探测的单元测试：node --test test/
import assert from 'node:assert/strict'
import { mkdtemp, mkdir, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { isEngineDir, resolveEngine } from '../src/engine.js'
import { countUnits } from '../src/scan.js'
import { renderSkillBody } from '../src/skill.js'
import { isUnder, realpathDeep, resolveInsideRoots } from '../src/util.js'

async function fakeEngine() {
  const dir = await mkdtemp(join(tmpdir(), 'vw-engine-'))
  await mkdir(join(dir, 'bin'), { recursive: true })
  await writeFile(join(dir, 'bin', 'vw.mjs'), '// fake\n')
  await writeFile(join(dir, 'package.json'), JSON.stringify({ name: 'video-make-master', version: '9.9.9' }))
  return dir
}

test('isUnder 判定目录包含关系', () => {
  assert.equal(isUnder('/a/b', '/a/b'), true)
  assert.equal(isUnder('/a/b', '/a/b/c'), true)
  assert.equal(isUnder('/a/b', '/a/bc'), false)
  assert.equal(isUnder('/a/b', '/a'), false)
  assert.equal(isUnder('/a/b', '/a/b/../c'), false)
})

test('realpathDeep 对不存在的路径也能解析到已存在的祖先', async () => {
  // macOS 的 /var 是 /private/var 的符号链接，先规范化再比较
  const root = realpathDeep(await mkdtemp(join(tmpdir(), 'vw-root-')))
  const resolved = realpathDeep(join(root, 'not', 'there'))
  assert.equal(resolved.startsWith(root), true)
  assert.equal(resolved.endsWith(join('not', 'there')), true)
})

test('resolveInsideRoots 拒绝根目录之外的路径', async () => {
  const root = realpathDeep(await mkdtemp(join(tmpdir(), 'vw-root-')))
  const inside = resolveInsideRoots([root], join(root, 'project'))
  assert.equal(inside.startsWith(root), true)
  assert.throws(() => resolveInsideRoots([root], '/etc'), /不在已授权/)
  assert.throws(() => resolveInsideRoots([root], join(root, '..', 'elsewhere')), /不在已授权/)
  assert.throws(() => resolveInsideRoots([root], ''), /缺少路径/)
})

test('countUnits 按模式数单元', () => {
  assert.equal(countUnits('explainer', { beats: [1, 2, 3] }), 3)
  assert.equal(countUnits('cut', { intro: {}, points: [1, 2], outro: {} }), 4)
  assert.equal(countUnits('talk', { chapters: [{ beats: [1, 2] }, { beats: [3] }] }), 3)
  assert.equal(countUnits('demo', { scenes: [1, 2] }), 2)
  assert.equal(countUnits('explainer', null), 0)
  assert.equal(countUnits('cut', {}), 0)
})

test('resolveEngine 按优先级找到引擎', async () => {
  const dir = await fakeEngine()
  const engine = resolveEngine({ config: { engine: dir }, env: {} })
  assert.equal(engine.ok, true)
  assert.equal(engine.source, 'config')
  assert.equal(engine.version, '9.9.9')
  assert.equal(engine.deps, false)

  const missing = resolveEngine({ config: { engine: join(dir, 'nope') }, env: {} })
  assert.equal(missing.ok, false)

  const fromWorkspace = resolveEngine({ env: {}, workspaceCandidates: [join(dir, 'nope'), dir] })
  assert.equal(fromWorkspace.ok, true)
  assert.equal(fromWorkspace.source, 'workspace')
  assert.equal(isEngineDir(dir), true)
  assert.equal(isEngineDir(join(dir, 'nope')), false)
})

test('renderSkillBody 注入引擎路径并统一 vw 写法', () => {
  const dir = '/tmp/engine'
  const body = renderSkillBody({ ok: true, dir, version: '1.0.0', deps: true })
  assert.match(body, /node "\/tmp\/engine\/bin\/vw\.mjs"/)
  assert.equal(body.includes('工具位于本 skill 目录'), false)
  assert.equal(body.includes('node bin/vw.mjs'), false)
  assert.match(body, /vw footage/)

  const missing = renderSkillBody({ ok: false })
  assert.match(missing, /安装引擎/)
})
