#!/usr/bin/env node
/**
 * 发布前自检：必需文件、Host 模块导出、客户端产物、清单里的路径都存在。
 * 失败时以非零退出码结束。
 */
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = dirname(dirname(fileURLToPath(import.meta.url)))
const problems = []
const manifest = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))

function need(relative) {
  if (!existsSync(join(root, relative))) problems.push(`缺少文件：${relative}`)
}

for (const file of ['index.js', 'cordis.patch.yml', 'dist/client.js', 'icon.svg', 'skill/SKILL.md', 'LICENSE']) {
  need(file)
}

// 清单里声明的导出路径必须真实存在。
for (const [name, target] of Object.entries(manifest.exports || {})) {
  const value = typeof target === 'string' ? target : target.default
  if (value && !existsSync(join(root, value))) problems.push(`exports[${name}] 指向不存在的文件：${value}`)
}

// Host 半片的导出形状。
const host = await import('../index.js')
if (typeof host.apply !== 'function') problems.push('index.js 没有导出 apply')
if (!Array.isArray(host.inject)) problems.push('index.js 没有导出 inject 数组')
if (host.name !== 'video-workbench') problems.push('index.js 的 name 应该是 video-workbench')

// 客户端产物：能解析、id 与包名一致、返回 slots/locale 注入。
const client = readFileSync(join(root, 'dist/client.js'), 'utf8')
try {
  // eslint-disable-next-line no-new-func
  new Function(client)
} catch (error) {
  problems.push(`dist/client.js 语法错误：${error.message}`)
}
if (!client.includes(`id: '${manifest.name}'`)) problems.push('dist/client.js 的模块 id 必须等于包名')
if (!client.includes("inject: ['slots', 'locale']")) problems.push("dist/client.js 必须返回 inject: ['slots', 'locale']")

// 补丁文件必须引用包名。
const patch = readFileSync(join(root, 'cordis.patch.yml'), 'utf8')
if (!patch.includes(`name: '${manifest.name}'`)) problems.push('cordis.patch.yml 没有引用包名')

if (problems.length) {
  for (const problem of problems) console.error(`✗ ${problem}`)
  process.exit(1)
}
console.log(`✓ 自检通过：${manifest.name}@${manifest.version}`)
