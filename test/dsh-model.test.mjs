// 视觉模型默认值：跟随当前 DSH 的模型配置。
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { normalizeOpenAIBaseURL, pickVisionModel, resolveDshModel } from '../src/dsh-model.js'
import { modelKeyAvailable } from '../src/engine.js'

const profile = {
  baseURL: 'http://oneapi.ai-chat.host:8602',
  apiKeyEnv: 'DUCC_AUTH_TOKEN',
  models: [
    { id: 'auto' },
    { id: 'DeepSeek-V4-Flash-内部', input: ['text'] },
    { id: 'DeepSeek-V4.1-Flash-内部', input: ['text', 'image'] },
  ],
}

function fakeCtx({ key = 'sk-test', selection = { provider: 'baidu-oneapi', model: 'auto' } } = {}) {
  const services = {
    llm: {
      listConfigurableProviders: () => [{ provider: 'baidu-oneapi', settingsNs: 'llm-pi-ai', settingsPath: ['providers', 'baidu-oneapi'] }],
      listModels: async () => [
        { id: 'auto', inputModalities: ['text'] },
        { id: 'DeepSeek-V4.1-Flash-内部', inputModalities: ['text', 'image'] },
      ],
    },
    agentDefaultModel: { currentSelection: () => selection },
    settings: { describe: () => [{ ns: 'llm-pi-ai', value: { providers: { 'baidu-oneapi': profile } } }] },
    credentials: { resolve: async () => (key ? { value: key } : undefined) },
  }
  return { get: (name) => services[name] }
}

test('baseURL 归一成 OpenAI 兼容端点', () => {
  assert.equal(normalizeOpenAIBaseURL('http://oneapi.ai-chat.host:8602'), 'http://oneapi.ai-chat.host:8602/v1')
  assert.equal(normalizeOpenAIBaseURL('https://api.openai.com/v1'), 'https://api.openai.com/v1')
  assert.equal(normalizeOpenAIBaseURL('https://api.openai.com/v1/'), 'https://api.openai.com/v1')
  assert.equal(normalizeOpenAIBaseURL(''), '')
})

test('视觉模型：默认模型不能看图时挑第一个带 image 的模型', () => {
  assert.equal(pickVisionModel(profile, 'auto', []), 'DeepSeek-V4.1-Flash-内部')
  assert.equal(pickVisionModel(profile, 'DeepSeek-V4.1-Flash-内部', []), 'DeepSeek-V4.1-Flash-内部')
  assert.equal(pickVisionModel({ models: [{ id: 'x' }] }, 'x', [{ id: 'y', inputModalities: ['image'] }]), 'y')
  assert.equal(pickVisionModel(null, 'auto', []), 'auto')
})

test('resolveDshModel 读取 provider 的 baseURL / 凭据 / 图像模型', async () => {
  const dsh = await resolveDshModel(fakeCtx(), {})
  assert.equal(dsh.available, true)
  assert.equal(dsh.provider, 'baidu-oneapi')
  assert.equal(dsh.model, 'DeepSeek-V4.1-Flash-内部')
  assert.equal(dsh.baseURL, 'http://oneapi.ai-chat.host:8602/v1')
  assert.equal(dsh.apiKey, 'sk-test')
  assert.equal(modelKeyAvailable('/nonexistent', {}, null, dsh), true)
})

test('resolveDshModel 缺凭据或服务时不可用', async () => {
  const noKey = await resolveDshModel(fakeCtx({ key: '' }), {})
  assert.equal(noKey.available, false)
  assert.equal(modelKeyAvailable('/nonexistent', {}, null, noKey), false)
  const bare = await resolveDshModel({ get: () => undefined }, {})
  assert.equal(bare.available, false)
})
