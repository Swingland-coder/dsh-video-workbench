// Host 路由的进程内测试：伪造 ctx / req / res，不起真实 Web 服务。
// node --test test/*.test.mjs
import assert from 'node:assert/strict'
import { mkdtemp, mkdir, readFile, writeFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { Writable } from 'node:stream'
import { test } from 'node:test'
import { createState, handle } from '../src/api.js'
import { realpathDeep } from '../src/util.js'

const PREFIX = '/video-workbench'

async function fixture() {
  const root = realpathDeep(await mkdtemp(join(tmpdir(), 'vw-host-')))
  const engine = join(root, 'engine')
  await mkdir(join(engine, 'bin'), { recursive: true })
  await writeFile(
    join(engine, 'bin', 'vw.mjs'),
    'console.log("hello from vw " + process.argv.slice(2).join(" "))\n',
  )
  await writeFile(join(engine, 'package.json'), JSON.stringify({ name: 'video-make-master', version: '1.2.3' }))

  const project = join(root, 'project')
  await mkdir(join(project, 'out'), { recursive: true })
  await writeFile(
    join(project, 'script.json'),
    JSON.stringify({ title: '测试片', aspect: '16:9', beats: [{ id: 'b1' }, { id: 'b2' }, { id: 'b3' }] }),
  )
  await writeFile(join(project, 'timeline.json'), JSON.stringify({ fps: 30, width: 1920, height: 1080, frames: 2700, beats: [1, 2, 3] }))
  await writeFile(join(project, 'out', 'final.mp4'), Buffer.from('0123456789'))
  await writeFile(join(project, 'contact.jpg'), Buffer.from('jpg'))
  return { root, engine, project }
}

function fakeCtx({ rejection, subprocess } = {}) {
  return {
    get(name) {
      if (name === 'connection') return { requestRejection: () => rejection }
      if (name === 'subprocess') return subprocess
      return undefined
    },
  }
}

function request(method, url, body) {
  const chunks = body === undefined ? [] : [Buffer.from(JSON.stringify(body))]
  return {
    method,
    url,
    headers: {},
    async *[Symbol.asyncIterator]() {
      for (const chunk of chunks) yield chunk
    },
  }
}

function response() {
  const chunks = []
  const headers = {}
  const res = new Writable({
    write(chunk, _encoding, callback) {
      chunks.push(Buffer.from(chunk))
      callback()
    },
  })
  res.statusCode = 200
  res.headersSent = false
  res.setHeader = (name, value) => {
    headers[String(name).toLowerCase()] = value
  }
  res.getHeader = (name) => headers[String(name).toLowerCase()]
  res.body = () => Buffer.concat(chunks).toString('utf8')
  res.json = () => JSON.parse(res.body())
  res.raw = () => Buffer.concat(chunks)
  res.finished = new Promise((resolve) => res.on('finish', resolve))
  return res
}

async function call(ctx, state, method, url, body) {
  const req = request(method, url, body)
  const res = response()
  await handle(ctx, state, req, res)
  await res.finished
  return res
}

const api = (path) => `${PREFIX}/api/${path}`

test('health 与鉴权', async () => {
  const { root, engine } = await fixture()
  const state = createState(fakeCtx(), { engine, roots: [root] })

  const ok = await call(fakeCtx(), state, 'GET', api('health'))
  assert.equal(ok.statusCode, 200)
  assert.equal(ok.json().ok, true)

  const denied = await call(fakeCtx({ rejection: 403 }), state, 'GET', api('health'))
  assert.equal(denied.statusCode, 403)

  const missing = await call(fakeCtx(), state, 'GET', api('nope'))
  assert.equal(missing.statusCode, 404)
})

test('state 列出引擎与工程', async () => {
  const { root, engine, project } = await fixture()
  // 设置文件落在 $DSH_HOME/video-workbench；测试里指到临时目录，避免写到真实 ~/.dsh
  const previousHome = process.env.DSH_HOME
  process.env.DSH_HOME = join(root, 'home')
  try {
    const state = createState(fakeCtx(), { engine, roots: [root] })
    const res = await call(fakeCtx(), state, 'GET', api('state'))
    const data = res.json()

    assert.equal(data.engine.ok, true)
    assert.equal(data.engine.version, '1.2.3')
    assert.equal(data.engine.source, 'config')
    assert.ok(data.roots.includes(root))
    assert.equal(data.projects.length, 1)
    assert.equal(data.projects[0].dir, project)
    assert.equal(data.projects[0].mode, 'explainer')
    assert.equal(data.projects[0].count, 3)
    assert.ok(data.projects[0].final)
    assert.ok(data.commands.includes('check'))
    // 默认生成位置：没配置 projectsDir 时用 DSH 里固定的「视频制作大师」文件夹
    const expectedBase = realpathDeep(join(root, 'home', 'video-workbench', '视频制作大师'))
    assert.equal(data.defaultBase, expectedBase)
    assert.equal(data.settings.projectsDir, '')
    assert.ok(data.roots.includes(expectedBase))

    // 在设置里指定生成位置后，它会成为默认生成位置，并变成授权根目录
    const target = join(root, 'generated')
    const saved = await call(fakeCtx(), state, 'POST', api('settings'), { projectsDir: target })
    assert.equal(saved.statusCode, 200)
    const after = (await call(fakeCtx(), state, 'GET', api('state'))).json()
    assert.equal(after.defaultBase, realpathDeep(target))
    assert.ok(after.roots.includes(realpathDeep(target)))
    assert.equal(after.settings.projectsDir, realpathDeep(target))
  } finally {
    if (previousHome === undefined) delete process.env.DSH_HOME
    else process.env.DSH_HOME = previousHome
  }
})

test('project 详情与台本写回', async () => {
  const { root, engine, project } = await fixture()
  const state = createState(fakeCtx(), { engine, roots: [root] })
  const ctx = fakeCtx()

  const detail = (await call(ctx, state, 'GET', api(`project?dir=${encodeURIComponent(project)}`))).json()
  assert.equal(detail.scriptFile, 'script.json')
  assert.equal(detail.timeline.seconds, 90)
  assert.equal(detail.timeline.arrays.beats, 3)
  assert.equal(detail.final.bytes, 10)

  const saved = await call(ctx, state, 'PUT', api('project/file'), {
    dir: project,
    name: 'script.json',
    text: JSON.stringify({ beats: [{ id: 'b1' }, { id: 'b2' }, { id: 'b3' }, { id: 'b4' }] }),
  })
  assert.equal(saved.statusCode, 200)
  assert.equal(JSON.parse(await readFile(join(project, 'script.json'), 'utf8')).beats.length, 4)

  const bad = await call(ctx, state, 'PUT', api('project/file'), { dir: project, name: 'script.json', text: '{' })
  assert.equal(bad.statusCode, 400)

  const forbidden = await call(ctx, state, 'PUT', api('project/file'), { dir: project, name: 'package.json', text: '{}' })
  assert.equal(forbidden.statusCode, 400)

  const outside = await call(ctx, state, 'GET', api(`project?dir=${encodeURIComponent('/etc')}`))
  assert.equal(outside.statusCode, 400)
})

test('run 走白名单并在完成后给出日志', async () => {
  const { root, engine, project } = await fixture()
  const state = createState(fakeCtx(), { engine, roots: [root] })
  const ctx = fakeCtx()

  const started = await call(ctx, state, 'POST', api('run'), { cmd: 'check', dir: project, args: ['.'] })
  assert.equal(started.statusCode, 200)
  const id = started.json().job.id

  let job = started.json().job
  for (let attempt = 0; attempt < 100 && job.status === 'running'; attempt += 1) {
    await new Promise((resolve) => setTimeout(resolve, 50))
    job = (await call(ctx, state, 'GET', api(`job?id=${id}`))).json().job
  }
  assert.equal(job.status, 'done')
  assert.match(job.log, /hello from vw check/)

  const rejected = await call(ctx, state, 'POST', api('run'), { cmd: 'rm', dir: project, args: ['.'] })
  assert.equal(rejected.statusCode, 400)

  const escape = await call(ctx, state, 'POST', api('run'), { cmd: 'check', dir: project, args: ['/etc'] })
  assert.equal(escape.statusCode, 400)

  const flag = await call(ctx, state, 'POST', api('run'), { cmd: 'check', dir: project, args: ['.', '--nope'] })
  assert.equal(flag.statusCode, 400)
})

test('run 优先使用 DSH 的受管子进程', async () => {
  const { root, engine, project } = await fixture()
  const calls = []
  const subprocess = {
    spawn(spec) {
      calls.push(spec)
      const reader = {
        readFrom(offset) {
          return offset === 0
            ? { text: 'managed log\n', nextOffset: 12, lossy: false }
            : { text: '', nextOffset: offset, lossy: false }
        },
      }
      return {
        collected: { stdout: reader, stderr: reader },
        done: Promise.resolve({ exitCode: 0, signal: null }),
        terminate() {},
        waitForExit: async () => true,
      }
    },
  }
  const ctx = fakeCtx({ subprocess })
  const state = createState(ctx, { engine, roots: [root] })

  const started = await call(ctx, state, 'POST', api('run'), { cmd: 'snap', dir: project, args: ['.'] })
  const id = started.json().job.id
  let job = started.json().job
  for (let attempt = 0; attempt < 100 && job.status === 'running'; attempt += 1) {
    await new Promise((resolve) => setTimeout(resolve, 50))
    job = (await call(ctx, state, 'GET', api(`job?id=${id}`))).json().job
  }

  assert.equal(job.status, 'done')
  assert.match(job.log, /managed log/)
  assert.equal(calls.length, 1)
  assert.equal(calls[0].argv[1].endsWith('bin/vw.mjs'), true)
  assert.equal(calls[0].argv[2], 'snap')
  assert.equal(calls[0].cwd, project)
  assert.equal(typeof calls[0].graceMs, 'number')
  // 环境变量白名单：只放行基础项与 VW_*
  assert.equal(calls[0].env.PATH, process.env.PATH)
})

test('file 预览支持 Range 并拒绝越界路径', async () => {
  const { root, engine, project } = await fixture()
  const state = createState(fakeCtx(), { engine, roots: [root] })
  const ctx = fakeCtx()

  const full = await call(ctx, state, 'GET', api(`file?dir=${encodeURIComponent(project)}&path=out/final.mp4`))
  assert.equal(full.statusCode, 200)
  assert.equal(full.getHeader('content-type'), 'video/mp4')
  assert.equal(full.raw().toString('utf8'), '0123456789')

  const req = request('GET', api(`file?dir=${encodeURIComponent(project)}&path=out/final.mp4`))
  req.headers.range = 'bytes=2-5'
  const ranged = response()
  await handle(ctx, state, req, ranged)
  await ranged.finished
  assert.equal(ranged.statusCode, 206)
  assert.equal(ranged.getHeader('content-range'), 'bytes 2-5/10')
  assert.equal(ranged.raw().toString('utf8'), '2345')

  const escape = await call(ctx, state, 'GET', api(`file?dir=${encodeURIComponent(project)}&path=../../etc/passwd`))
  assert.equal(escape.statusCode, 400)

  const type = await call(ctx, state, 'GET', api(`file?dir=${encodeURIComponent(project)}&path=script.json`))
  assert.equal(type.statusCode, 200)
  assert.match(String(type.getHeader('content-type')), /application\/json/)
})

test('skill 返回渲染过引擎路径的正文', async () => {
  const { root, engine } = await fixture()
  const state = createState(fakeCtx(), { engine, roots: [root] })
  const res = await call(fakeCtx(), state, 'GET', api('skill'))
  const data = res.json()
  assert.equal(data.name, 'video-make-master')
  assert.ok(data.description.length > 20)
  assert.match(data.content, new RegExp(engine.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')))
})

test('刚初始化的工程（只有 source.txt / assets.json）也会出现在列表', async () => {
  const { root, engine } = await fixture()
  const fresh = join(root, 'fresh-project')
  await mkdir(fresh, { recursive: true })
  await writeFile(join(fresh, 'source.txt'), '正文')
  await writeFile(join(fresh, 'assets.json'), '[]')

  const state = createState(fakeCtx(), { engine, roots: [root] })
  const data = (await call(fakeCtx(), state, 'GET', api('state'))).json()
  const found = data.projects.find((project) => project.dir === fresh)
  assert.ok(found, '待写台本的工程也要列出来')
  assert.equal(found.pending, true)
  assert.equal(found.scriptFile, 'script.json')
  assert.equal(found.count, 0)

  const detail = (await call(fakeCtx(), state, 'GET', api(`project?dir=${encodeURIComponent(fresh)}`))).json()
  assert.equal(detail.pending, true)
  assert.equal(detail.scriptText, '')
})

test('init 的源文件允许在工作区外，但必须存在；不存在时不建目录', async () => {
  const { root, engine } = await fixture()
  const state = createState(fakeCtx(), { engine, roots: [root] })
  const ctx = fakeCtx()

  // 工作区之外的源文件：放在另一个临时目录
  const outside = realpathDeep(await mkdtemp(join(tmpdir(), 'vw-source-')))
  const source = join(outside, 'article.md')
  await writeFile(source, '# hello')

  const target = join(root, 'new-proj')
  const started = await call(ctx, state, 'POST', api('run'), { cmd: 'init', dir: root, args: [source, target] })
  assert.equal(started.statusCode, 200)
  let job = started.json().job
  for (let attempt = 0; attempt < 80 && job.status === 'running'; attempt += 1) {
    await new Promise((resolve) => setTimeout(resolve, 50))
    job = (await call(ctx, state, 'GET', api(`job?id=${job.id}`))).json().job
  }
  assert.equal(job.status, 'done')
  assert.equal(job.cmd, 'init')

  // 源文件不存在：直接 400，不创建目录
  const missingTarget = join(root, 'missing-proj')
  const missing = await call(ctx, state, 'POST', api('run'), {
    cmd: 'init',
    dir: root,
    args: [join(outside, 'nope.pdf'), missingTarget],
  })
  assert.equal(missing.statusCode, 400)
  assert.match(missing.json().error, /源文件不存在/)
  assert.equal(existsSync(missingTarget), false, '失败时不应该留下空目录')
})

test('review 里全部是审查失败（ok:null）时 errors 计入，不会被当成 0 项有问题', async () => {
  const { readProjectDetail } = await import('../src/scan.js')
  const { project } = await fixture()
  await writeFile(
    join(project, 'review.json'),
    JSON.stringify([
      { id: 'b01', ok: null, error: '没有找到 API 密钥' },
      { id: 'b02', ok: null, error: '没有找到 API 密钥' },
      { id: 'b03', ok: true, score: 0.9, issues: [] },
      { id: 'b04', ok: false, score: 0.2, issues: [{ kind: 'layout', detail: '溢出' }] },
    ]),
  )
  const detail = await readProjectDetail(project)
  assert.equal(detail.review.total, 4)
  assert.equal(detail.review.errors, 2)
  assert.equal(detail.review.failed, 1)
})
