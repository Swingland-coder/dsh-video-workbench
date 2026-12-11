// dsh-video-workbench Host 半片。
// 注册 /video-workbench 前缀路由（工作台界面与预览用），并把随包附带的
// video-make-master 技能注册进 DSH 的技能注册表（Agent 可直接按名加载）。
import { createState, handle } from './src/api.js'
import { resolveEngine } from './src/engine.js'
import { SKILL_DIR, SKILL_FILE, readSkillFile, renderSkillBody } from './src/skill.js'

export const name = 'video-workbench'
export const inject = ['webServer', 'connection']

// 与 @deepseek-ai/dsh-skill 的 BUNDLED_SKILL_RANK 一致；不引入该包，避免版本耦合。
const BUNDLED_SKILL_RANK = 600

function createSkillProvider(state) {
  const candidate = () => {
    const { name: skillName, description } = readSkillFile()
    return {
      name: skillName,
      description,
      invocation: { modelInvocable: true, userInvocable: true },
      source: 'bundled',
      provider: 'video-workbench',
      resourceBase: { kind: 'directory', path: SKILL_DIR },
      path: SKILL_FILE,
      rank: BUNDLED_SKILL_RANK,
      locator: SKILL_FILE,
    }
  }
  return {
    name: 'video-workbench',
    async list() {
      return [candidate()]
    },
    async get(winner) {
      const engine = state ? state.engine() : resolveEngine({})
      return { ...winner, content: renderSkillBody(engine) }
    },
  }
}

export function apply(ctx, config = {}) {
  const state = createState(ctx, config)

  ctx.effect(
    () =>
      ctx.webServer.register({
        kind: 'prefix',
        path: '/video-workbench',
        handler: (req, res) => handle(ctx, state, req, res),
      }),
    'video-workbench: routes',
  )

  // 技能注册表可用时再挂技能（有的 profile 不装 dsh-skill）。
  ctx.inject(['skills'], (skillCtx) => {
    skillCtx.effect(
      () => skillCtx.skills.registerProvider(() => createSkillProvider(state)),
      'video-workbench: skill',
    )
  })

  ctx.effect(() => () => state.dispose(), 'video-workbench: dispose')
}
