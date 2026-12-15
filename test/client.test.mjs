// 客户端冒烟测试：把 client/*.js 拼成模块，在 Node 里用 react-dom/server 渲染各组件。
// 找不到 React 时整组跳过（插件自身不依赖 React）。
import assert from 'node:assert/strict'
import { readdir, readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { test } from 'node:test'
import { resolveEngine } from '../src/engine.js'

const root = dirname(dirname(fileURLToPath(import.meta.url)))
const clientDir = join(root, 'client')

function loadReact() {
  const engine = resolveEngine({ env: process.env })
  const bases = [
    process.env.VW_WORKBENCH_REACT,
    join(root, 'node_modules'),
    engine.ok ? join(engine.dir, 'node_modules') : null,
  ].filter(Boolean)
  for (const base of bases) {
    try {
      const require = createRequire(join(base, 'probe.js'))
      return { React: require('react'), Server: require('react-dom/server') }
    } catch {
      /* 试下一个 */
    }
  }
  return null
}

async function buildModule(React) {
  const files = (await readdir(clientDir)).filter((name) => name.endsWith('.js')).sort()
  const chunks = []
  for (const name of files) chunks.push(await readFile(join(clientDir, name), 'utf8'))
  const header = `
    const React = require('react')
    const h = React.createElement
    const { useState, useEffect, useMemo, useRef, useCallback, useSyncExternalStore } = React
  `
  const footer = `
    return {
      inject: ['slots', 'locale'],
      apply,
      components: { Workbench, ProjectList, ProjectDetail, FlowTab, ScriptTab, OutputTab, SettingsPanel, NewProjectPanel },
    }
  `
  const source = `module.exports = (function (require) {${header}\n${chunks.join('\n')}\n${footer}\n})(__require)`
  const module = { exports: null }
  const requireStub = (spec) => {
    if (spec === 'react') return React
    throw new Error(`客户端不应 require 模块表之外的东西：${spec}`)
  }
  // eslint-disable-next-line no-new-func
  new Function('module', 'exports', '__require', source)(module, {}, requireStub)
  return module.exports
}

const react = loadReact()
const run = react ? test : test.skip

function fakeCtx() {
  const slots = []
  const dicts = []
  const ctx = {
    slots: {
      inject: (_name, callback) => {
        callback()
      },
      register: (options, component) => {
        slots.push({ options, component })
      },
    },
    locale: {
      bind: (namespace) => (key, params) => {
        const dict = dicts.find((entry) => entry.namespace === namespace && entry.id.startsWith('zh'))?.dict || {}
        const raw = dict[key] || key
        return params ? raw.replace(/\{(\w+)\}/g, (all, name) => (name in params ? String(params[name]) : all)) : raw
      },
      register: (namespace, id, dict) => {
        dicts.push({ namespace, id, dict })
        return () => {}
      },
      getLocale: () => ({ active: 'zh-CN', locales: ['zh-CN', 'en'], revision: 1 }),
      subscribe: () => () => {},
      getSnapshot: () => ({ revision: 1 }),
    },
    effect: (fn) => {
      const dispose = fn()
      return () => {
        if (typeof dispose === 'function') dispose()
      }
    },
    get: () => undefined,
  }
  return { ctx, slots, dicts }
}

const project = {
  dir: '/ws/demo',
  name: 'demo',
  title: '演示片',
  mode: 'explainer',
  scriptFile: 'script.json',
  aspect: '16:9',
  count: 3,
  scriptError: null,
  mtime: 1,
  timelineMtime: 1,
  contactMtime: 1,
  final: { bytes: 2048, mtime: 1 },
  draft: null,
  reviewMtime: null,
}

const detail = {
  ...project,
  scriptText: '{"beats":[]}',
  timeline: { fps: 30, frames: 2700, seconds: 90, width: 1920, height: 1080, comp: null, title: '', arrays: { beats: 3 } },
  review: { total: 2, failed: 1, items: [{ id: 'b1', ok: true, score: 9, error: null, issues: [] }, { id: 'b2', ok: false, score: 5, error: null, issues: [{ kind: 'overlap', detail: '文字重叠' }] }] },
  files: [{ name: 'script.json', bytes: 12, mtime: 1 }],
  snapCount: 6,
}

const state = {
  version: '0.1.0',
  engine: { ok: true, source: 'config', dir: '/eng', version: '1.0.0', deps: true, managed: '/managed', tried: [] },
  roots: ['/ws'],
  settings: { engine: '', roots: [] },
  projects: [project],
  scan: { truncated: false, errors: [] },
  results: {},
  jobs: [],
  commands: ['check'],
}

run('客户端模块注册 slots 与字典', async () => {
  const mod = await buildModule(react.React)
  assert.deepEqual(mod.inject, ['slots', 'locale'])

  const { ctx, slots, dicts } = fakeCtx()
  mod.apply(ctx)

  const main = slots.find((entry) => entry.options.name === 'main')
  const panel = slots.find((entry) => entry.options.name === 'sidebar.panellist')
  assert.ok(main && panel, 'main 与 sidebar.panellist 都要注册')
  assert.equal(main.options.key, panel.options.id, 'main 的 key 必须与侧栏 id 一致')
  assert.equal(typeof main.component, 'function')
  assert.equal(typeof panel.component, 'function')
  assert.ok(dicts.some((entry) => entry.namespace === 'video-workbench' && entry.id === 'zh'))
  assert.ok(dicts.some((entry) => entry.namespace === 'video-workbench' && entry.id === 'zh-CN'))
})

run('各组件可以渲染', async () => {
  const mod = await buildModule(react.React)
  const { ctx } = fakeCtx()
  mod.apply(ctx)
  const { React, Server } = react
  const h = React.createElement
  const render = (component, props) => Server.renderToStaticMarkup(h(component, props))
  const C = mod.components

  const list = render(C.ProjectList, { state, selectedDir: '/ws/demo', onSelect() {}, onNew() {}, onSettings() {} })
  assert.match(list, /视频工作台/)
  assert.match(list, /引擎 1\.0\.0/)
  assert.match(list, /演示片/)
  assert.match(list, /讲解/)

  const flow = render(C.ProjectDetail, {
    detail,
    state,
    tab: 'flow',
    setTab() {},
    results: {},
    job: { id: 'j1', cmd: 'snap', title: 'vw snap', projectDir: '/ws/demo', status: 'running', code: null, log: 'hello', truncated: false, startedAt: Date.now() },
    onRun() {},
    onCancel() {},
    onSave() {},
    onRefresh() {},
    onCopyLog() {},
    copied: false,
  })
  assert.match(flow, /校验台本/)
  assert.match(flow, /出片/)
  assert.match(flow, /hello/)
  assert.match(flow, /运行中/)

  const script = render(C.ProjectDetail, { detail, state, tab: 'script', setTab() {}, job: null, results: {}, onRun() {}, onCancel() {}, onSave() {}, onRefresh() {}, onCopyLog() {}, copied: false })
  assert.match(script, /script\.json/)
  assert.match(script, /<textarea/)

  const output = render(C.ProjectDetail, { detail, state, tab: 'output', setTab() {}, job: null, results: {}, onRun() {}, onCancel() {}, onSave() {}, onRefresh() {}, onCopyLog() {}, copied: false })
  assert.match(output, /<video/)
  assert.match(output, /video-workbench\/api\/file/)
  assert.match(output, /文字重叠/)

  const settings = render(C.SettingsPanel, { state, onSave: async () => {}, onClose() {}, onDoctor() {}, onInstall() {}, job: null })
  assert.match(settings, /引擎目录/)
  assert.match(settings, /扫描目录/)

  const create = render(C.NewProjectPanel, { base: '/ws', onCreate: async () => {}, onClose() {} })
  assert.match(create, /新建工程/)
  assert.match(create, /\/ws\//)

})

run('待写台本的工程提示去写台本', async () => {
  const mod = await buildModule(react.React)
  const { ctx } = fakeCtx()
  mod.apply(ctx)
  const { React, Server } = react
  const h = React.createElement
  const pending = { ...detail, pending: true, scriptText: '', timeline: null, review: null, count: 0, contactMtime: null, final: null, draft: null }
  const html = Server.renderToStaticMarkup(h(mod.components.ProjectDetail, {
    detail: pending,
    state,
    tab: 'flow',
    setTab() {},
    job: null,
    results: {},
    onRun() {},
    onCancel() {},
    onSave() {},
    onRefresh() {},
    onCopyLog() {},
    copied: false,
  }))
  assert.match(html, /还没有台本|no script yet/i)
  assert.match(html, /去写台本|Write the script/i)
})

run('流程页启动前做环境检查：缺依赖/缺视觉模型给出处理方式', async () => {
  const mod = await buildModule(react.React)
  const { ctx } = fakeCtx()
  mod.apply(ctx)
  const { React, Server } = react
  const h = React.createElement
  const noDeps = {
    ...state,
    engine: { ...state.engine, deps: false, model: false },
  }
  const html = Server.renderToStaticMarkup(h(mod.components.ProjectDetail, {
    detail,
    state: noDeps,
    tab: 'flow',
    setTab() {},
    job: null,
    results: {},
    onRun() {},
    onCancel() {},
    onSave() {},
    onRefresh() {},
    onCopyLog() {},
    copied: false,
    skipSee: false,
    onSkipSee() {},
    onInstallDeps() {},
    onOpenSettings() {},
  }))
  assert.match(html, /Remotion/)
  assert.match(html, /视觉模型/)
  assert.match(html, /跳过视觉审查|Skip visual review|跳过/)
})
