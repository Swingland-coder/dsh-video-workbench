/* 每个视频工程 = DSH 工作区「视频制作大师」下的一个独立会话。
 * 这里用 DSH 客户端服务（workspaces / sessions / uiWorkspace）创建会话、改名、
 * 发一条开工提示词，并切到那个会话，让执行过程在对话里可见。 */

let vwCtx = null
let vwDefaultBase = ''

const VW_STORE_SESSIONS = 'vw:sessions'

/** 工程目录 → DSH 会话 id（存在浏览器的 localStorage 里）。 */
function vwSessionMap() {
  try {
    const parsed = JSON.parse(globalThis.localStorage?.getItem(VW_STORE_SESSIONS) || '{}')
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {}
  } catch {
    return {}
  }
}

function vwSaveSessionMap(map) {
  try {
    globalThis.localStorage?.setItem(VW_STORE_SESSIONS, JSON.stringify(map))
  } catch {
    /* 隐私模式下忽略 */
  }
}

function vwServices() {
  const get = (name) => (vwCtx && typeof vwCtx.get === 'function' ? vwCtx.get(name) : null)
  return { workspaces: get('workspaces'), sessions: get('sessions'), uiWorkspace: get('uiWorkspace') }
}

/** 为工程创建（或找到已有的）独立 DSH 会话：工作区是「视频制作大师」文件夹。 */
async function vwEnsureProjectSession({ dir, title, kickoff, open = true }) {
  const { workspaces, sessions, uiWorkspace } = vwServices()
  if (!workspaces || !sessions) throw new Error('DSH session services are unavailable')
  const map = vwSessionMap()
  let sid = map[dir]
  let byId = {}
  try {
    byId = sessions.list?.getSnapshot?.()?.byId || {}
  } catch {
    byId = {}
  }
  if (!sid || !byId[sid]) {
    const base = vwDefaultBase || dir.replace(/\/[^/]+\/?$/, '')
    const ws = await workspaces.create({ path: base })
    sid = await sessions.create({ workspaceId: ws.workspaceId })
    map[dir] = sid
    vwSaveSessionMap(map)
  }
  let face = null
  let ref = null
  try {
    if (typeof sessions.retain === 'function') {
      ref = sessions.retain(sid, { source: 'video-workbench' })
      try {
        await ref.ready
      } catch {
        /* 打开失败也要继续尝试 */
      }
    }
    const actx = sessions.scope?.(sid)
    face = actx && sessions.sessionOf ? sessions.sessionOf(actx) : null
    if (face?.rename) {
      try {
        await face.rename(String(title || '视频工程').slice(0, 80))
      } catch {
        /* 改名失败不影响使用 */
      }
    }
    if (kickoff && face?.prompt) {
      const r = await face.prompt([{ type: 'text', text: kickoff }], 'queue')
      if (r && r.ok === false) throw new Error(r.error?.message || 'prompt rejected')
    }
  } finally {
    try {
      ref?.release?.()
    } catch {
      /* ignore */
    }
  }
  if (open && uiWorkspace?.openSession) {
    try {
      uiWorkspace.openSession(sid)
    } catch {
      /* 打不开会话不影响创建 */
    }
  }
  return sid
}

/** 让 Agent 在会话里开始该工程的提示词。 */
function vwKickoffPrompt(dir, title) {
  return [
    `使用 video-make-master 技能，为视频工程「${title || dir.split('/').pop()}」完成制作。`,
    `工程目录：${dir}`,
    '这个工程刚由视频工作台初始化（source.txt 与 assets.json 已就绪），台本还没写。',
    '请按技能流程：读 source.txt → 写 keyinfo.md 与 script.json → 运行 vw check / build / snap / render，直到 out/final.mp4 生成；每一步简要说明结果。',
  ].join('\n')
}

/** 已有会话时，让 Agent 接着把没做完的步骤跑完。 */
function vwKickoffContinuePrompt(dir, title) {
  return [
    `继续用 video-make-master 技能推进视频工程「${title || dir.split('/').pop()}」。`,
    `工程目录：${dir}`,
    '先看一下工程里已有的文件（script.json / timeline.json / contact.jpg / review.json / out/final.mp4），把还没完成的步骤按技能流程跑完；每一步简要说明结果。',
  ].join('\n')
}
