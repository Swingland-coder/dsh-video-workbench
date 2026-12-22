// 视觉模型的默认值：跟随当前 DSH 的模型配置（provider / 接口地址 / 凭据 / 图像模型）。
// 插件设置里显式填写的字段优先；没填的字段用这里解析出的 DSH 配置兜底。

/** 把 provider 的 baseURL 归一成 OpenAI 兼容端点（引擎会拼 /chat/completions）。 */
export function normalizeOpenAIBaseURL(raw) {
  if (typeof raw !== 'string' || !raw.trim()) return ''
  let url = raw.trim().replace(/\/+$/, '')
  if (!/\/v\d+$/i.test(url)) url += '/v1'
  return url
}

/** 在 provider 声明的模型里挑一个能看图的：默认模型优先，其次第一个带 image 的。 */
export function pickVisionModel(profile, defaultModel, models) {
  const declared = Array.isArray(profile?.models) ? profile.models : []
  const declaredImage = (m) => Array.isArray(m?.input) && m.input.includes('image')
  const declaredDefault = declared.find((m) => m && m.id === defaultModel)
  if (declaredDefault && declaredImage(declaredDefault)) return declaredDefault.id
  const declaredVision = declared.find(declaredImage)
  if (declaredVision) return declaredVision.id
  const list = Array.isArray(models) ? models : []
  const runtimeImage = (m) => Array.isArray(m?.inputModalities) && m.inputModalities.includes('image')
  const runtimeDefault = list.find((m) => m && m.id === defaultModel)
  if (runtimeDefault && runtimeImage(runtimeDefault)) return runtimeDefault.id
  const runtimeVision = list.find(runtimeImage)
  if (runtimeVision) return runtimeVision.id
  return defaultModel || ''
}

/**
 * 解析当前 DSH 的默认模型配置，得到引擎可直接用的 OpenAI 兼容端点。
 * 任何一步缺失都返回 available:false（不抛错，不影响插件其它功能）。
 * @param {object} ctx DSH 插件上下文
 * @param {NodeJS.ProcessEnv} [env]
 * @returns {Promise<{available: boolean, provider: string, model: string, baseURL: string, apiKey: string}>}
 */
export async function resolveDshModel(ctx, env = process.env) {
  const unavailable = { available: false, provider: '', model: '', baseURL: '', apiKey: '' }
  try {
    if (!ctx || typeof ctx.get !== 'function') return unavailable
    const llm = ctx.get('llm')
    const defaults = ctx.get('agentDefaultModel')
    if (!llm || !defaults || typeof defaults.currentSelection !== 'function') return unavailable
    const selection = defaults.currentSelection() || {}
    const provider = typeof selection.provider === 'string' ? selection.provider : ''
    if (!provider) return unavailable

    const settings = ctx.get('settings')
    const credentials = ctx.get('credentials')
    let profile = null
    try {
      const entries = typeof llm.listConfigurableProviders === 'function' ? llm.listConfigurableProviders() : []
      const entry = entries.find((e) => e && e.provider === provider)
      if (entry && settings && typeof settings.describe === 'function') {
        const described = settings.describe({ redactSecrets: true }) || []
        const section = described.find((d) => d && d.ns === entry.settingsNs)
        let value = section ? section.value : undefined
        for (const key of entry.settingsPath || []) {
          value = value && typeof value === 'object' ? value[key] : undefined
        }
        if (value && typeof value === 'object') profile = value
      }
    } catch {
      profile = null
    }

    const baseURL = normalizeOpenAIBaseURL(profile?.baseURL)
    const keyEnv = typeof profile?.apiKeyEnv === 'string' ? profile.apiKeyEnv : ''
    let apiKey = ''
    if (keyEnv) {
      try {
        if (credentials && typeof credentials.resolve === 'function') {
          const resolved = await credentials.resolve(keyEnv)
          if (resolved && typeof resolved.value === 'string') apiKey = resolved.value
        }
      } catch {
        /* 凭据服务不可用时退回环境变量 */
      }
      if (!apiKey && typeof env[keyEnv] === 'string') apiKey = env[keyEnv]
    }
    if (!apiKey && typeof profile?.apiKey === 'string') apiKey = profile.apiKey

    let models = []
    try {
      if (typeof llm.listModels === 'function') models = (await llm.listModels(provider)) || []
    } catch {
      models = []
    }
    const model = pickVisionModel(profile, selection.model || '', models)
    if (!baseURL || !apiKey || !model) return { available: false, provider, model, baseURL, apiKey: '' }
    return { available: true, provider, model, baseURL, apiKey }
  } catch {
    return unavailable
  }
}
