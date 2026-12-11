// 随插件附带的 Agent 技能：读取 skill/SKILL.md，按当前引擎路径渲染正文。
// 技能本身来自 video-make-master（Apache-2.0），这里只注入运行环境，不改写规则。
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { ENGINE_REPO, engineEntry } from './engine.js'

export const PACKAGE_ROOT = dirname(dirname(fileURLToPath(import.meta.url)))
export const SKILL_DIR = join(PACKAGE_ROOT, 'skill')
export const SKILL_FILE = join(SKILL_DIR, 'SKILL.md')

let cached = null

/** 读 SKILL.md，拆出 frontmatter 与正文（正文只解析一次）。 */
export function readSkillFile() {
  if (cached) return cached
  const raw = readFileSync(SKILL_FILE, 'utf8')
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(raw)
  const frontmatter = match ? match[1] : ''
  const body = match ? raw.slice(match[0].length) : raw
  const field = (name) => {
    const found = new RegExp(`^${name}:\\s*(.*)$`, 'm').exec(frontmatter)
    return found ? found[1].trim() : ''
  }
  cached = {
    name: field('name') || 'video-make-master',
    description: field('description'),
    license: field('license'),
    body,
  }
  return cached
}

/** 注册到 ctx.skills 时用的摘要字段。 */
export function skillSummary() {
  const { name, description } = readSkillFile()
  return { name, description }
}

function engineLine(engine) {
  const config = '模型端点、密钥与配音引擎的配置见 [docs/CONFIGURATION.md](docs/CONFIGURATION.md)。'
  if (engine?.ok) {
    const command = `node "${engineEntry(engine.dir)}"`
    const deps = engine.deps ? '' : '该引擎目录还没装依赖，先在里面运行 `npm install`。'
    return `下文 \`vw\` 指 \`${command}\`（引擎版本 ${engine.version ?? '未知'}）。工程目录 \`<dir>\` 自定，建议放在当前工作区下。开工前先跑 \`vw doctor\` 确认环境；${config}${deps}`
  }
  return `还没有找到 video-make-master 引擎：先在 DSH 的「视频工作台」面板点「安装引擎」，或手动 \`git clone ${ENGINE_REPO}\` 后 \`npm install\`。${config}`
}

/**
 * 渲染给模型看的技能正文：把「工具位于本 skill 目录」那一行换成当前引擎路径，
 * 并把正文里写死的 `node bin/vw.mjs` 统一成 `vw`。
 * @param {{ok: boolean, dir: string|null, version: string|null, deps: boolean}|null} engine
 */
export function renderSkillBody(engine) {
  const { body } = readSkillFile()
  const lines = body.split('\n')
  const marker = /工具位于本 skill 目录/
  const index = lines.findIndex((line) => marker.test(line))
  const line = engineLine(engine)
  if (index >= 0) lines[index] = line
  else lines.unshift(line)
  return lines.join('\n').replace(/node bin\/vw\.mjs/g, 'vw')
}
