// 任务执行：按步骤串行跑子进程，收集日志，支持取消与插件卸载时清理。
// 优先走 DSH 的 ctx.subprocess（受管进程组、退出时自动清理、环境变量已脱敏），
// 拿不到该服务时才退回 node:child_process。
import { spawn } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { fail } from './util.js'

const MAX_LOG_BYTES = 400_000
const MAX_STREAM_BYTES = 2_000_000
const MAX_RUNNING = 3
const MAX_JOBS = 30
const GRACE_MS = 5_000

function append(job, text) {
  if (!text) return
  job.chunks.push(text)
  job.bytes += text.length
  while (job.bytes > MAX_LOG_BYTES && job.chunks.length > 1) {
    const dropped = job.chunks.shift()
    job.bytes -= dropped.length
    job.truncated = true
  }
}

function publicJob(job) {
  return {
    id: job.id,
    title: job.title,
    cmd: job.cmd,
    status: job.status,
    code: job.code,
    startedAt: job.startedAt,
    endedAt: job.endedAt,
    cwd: job.cwd,
    projectDir: job.projectDir,
    log: job.chunks.join(''),
    truncated: job.truncated,
  }
}

export class Jobs {
  constructor({ ctx = null, env = process.env, onFinish = null } = {}) {
    this.ctx = ctx
    this.env = env
    this.onFinish = onFinish
    this.jobs = new Map()
  }

  list(limit = 20) {
    return [...this.jobs.values()]
      .sort((a, b) => b.startedAt - a.startedAt)
      .slice(0, limit)
      .map(publicJob)
  }

  get(id) {
    const job = this.jobs.get(id)
    return job ? publicJob(job) : null
  }

  runningCount() {
    let count = 0
    for (const job of this.jobs.values()) if (job.status === 'running') count += 1
    return count
  }

  hasRunningFor(dir) {
    for (const job of this.jobs.values()) {
      if (job.status === 'running' && job.projectDir === dir) return true
    }
    return false
  }

  /**
   * @param {{title: string, cmd?: string|null, steps: Array<{cmd: string, args: string[], cwd?: string, label?: string, env?: NodeJS.ProcessEnv}>, cwd: string, projectDir?: string|null}} input
   */
  start({ title, cmd = null, steps, cwd, projectDir = null }) {
    if (!Array.isArray(steps) || !steps.length) throw fail(400, '没有可执行的步骤')
    if (this.runningCount() >= MAX_RUNNING) throw fail(429, '已有多个任务在运行，请稍后再试')
    if (projectDir && this.hasRunningFor(projectDir)) throw fail(409, '这个工程已有任务在运行')

    const job = {
      id: randomUUID(),
      title: String(title || 'task'),
      cmd: typeof cmd === 'string' && cmd ? cmd : null,
      steps,
      cwd,
      projectDir,
      status: 'running',
      code: null,
      startedAt: Date.now(),
      endedAt: null,
      chunks: [],
      bytes: 0,
      truncated: false,
      offsets: { stdout: 0, stderr: 0 },
      handle: null,
      child: null,
      cancelled: false,
    }
    this.jobs.set(job.id, job)
    this.prune()
    void this.run(job)
    return publicJob(job)
  }

  cancel(id) {
    const job = this.jobs.get(id)
    if (!job) throw fail(404, '任务不存在')
    if (job.status !== 'running') return publicJob(job)
    job.cancelled = true
    this.terminate(job)
    return publicJob(job)
  }

  dispose() {
    for (const job of this.jobs.values()) {
      if (job.status !== 'running') continue
      job.cancelled = true
      this.terminate(job)
    }
  }

  terminate(job) {
    if (job.handle) {
      try {
        job.handle.terminate()
      } catch {
        /* 已经结束 */
      }
      return
    }
    if (job.child) {
      try {
        process.kill(-job.child.pid, 'SIGTERM')
      } catch {
        try {
          job.child.kill('SIGTERM')
        } catch {
          /* 已经结束 */
        }
      }
    }
  }

  prune() {
    if (this.jobs.size <= MAX_JOBS) return
    const finished = [...this.jobs.values()]
      .filter((job) => job.status !== 'running')
      .sort((a, b) => a.startedAt - b.startedAt)
    while (this.jobs.size > MAX_JOBS && finished.length) {
      const job = finished.shift()
      this.jobs.delete(job.id)
    }
  }

  async run(job) {
    for (const step of job.steps) {
      if (job.cancelled) break
      append(job, `\n$ ${step.label || [step.cmd, ...step.args].join(' ')}\n`)
      const code = await this.runStep(job, step)
      if (job.cancelled) break
      if (code !== 0) {
        job.code = code
        job.status = 'failed'
        break
      }
    }
    if (job.status === 'running') {
      job.status = job.cancelled ? 'cancelled' : 'done'
      job.code = job.cancelled ? 130 : 0
    }
    job.endedAt = Date.now()
    try {
      this.onFinish?.(job)
    } catch {
      /* 记录最近结果失败不影响任务 */
    }
  }

  runStep(job, step) {
    const subprocess = this.ctx?.get ? this.ctx.get('subprocess') : null
    if (subprocess && typeof subprocess.spawn === 'function') return this.runManaged(job, step, subprocess)
    return this.runRaw(job, step)
  }

  /** DSH 受管子进程：进程组由服务托管，日志按偏移增量读取。 */
  runManaged(job, step, subprocess) {
    return new Promise((resolve) => {
      let handle
      try {
        handle = subprocess.spawn({
          argv: [step.cmd, ...step.args],
          cwd: step.cwd || job.cwd,
          stdio: {
            stdin: 'ignore',
            stdout: { maxBytes: MAX_STREAM_BYTES },
            stderr: { maxBytes: MAX_STREAM_BYTES },
          },
          graceMs: GRACE_MS,
          env: step.env,
        })
      } catch (err) {
        append(job, `[无法启动] ${err.message}\n`)
        resolve(1)
        return
      }
      job.handle = handle
      const timer = setInterval(() => this.pump(job, handle), 500)
      timer.unref?.()
      const finish = (code, note) => {
        clearInterval(timer)
        this.pump(job, handle)
        job.handle = null
        if (note) append(job, note)
        resolve(code)
      }
      handle.done.then(
        (outcome) => {
          const signal = outcome?.signal
          finish(signal ? 130 : outcome?.exitCode ?? 1, signal ? `\n[进程被 ${signal} 结束]\n` : '')
        },
        (err) => finish(1, `[运行失败] ${err?.message || err}\n`),
      )
    })
  }

  pump(job, handle) {
    for (const stream of ['stdout', 'stderr']) {
      const reader = handle.collected?.[stream]
      if (!reader?.readFrom) continue
      try {
        const read = reader.readFrom(job.offsets[stream])
        if (read?.text) append(job, read.text)
        if (typeof read?.nextOffset === 'number') job.offsets[stream] = read.nextOffset
        if (read?.lossy) job.truncated = true
      } catch {
        /* 读不到就等下一轮 */
      }
    }
  }

  /** 退回方案：node:child_process + 独立进程组，取消时整组结束。 */
  runRaw(job, step) {
    return new Promise((resolve) => {
      let child
      try {
        child = spawn(step.cmd, step.args, {
          cwd: step.cwd || job.cwd,
          env: { ...this.env, ...(step.env || {}) },
          stdio: ['ignore', 'pipe', 'pipe'],
          detached: true,
        })
      } catch (err) {
        append(job, `[无法启动] ${err.message}\n`)
        resolve(1)
        return
      }
      job.child = child
      const onData = (chunk) => append(job, chunk.toString('utf8'))
      child.stdout?.on('data', onData)
      child.stderr?.on('data', onData)
      child.on('error', (err) => {
        append(job, `[无法启动] ${err.message}\n`)
        job.child = null
        resolve(1)
      })
      child.on('close', (code, signal) => {
        job.child = null
        if (signal) append(job, `\n[进程被 ${signal} 结束]\n`)
        resolve(signal ? 130 : code ?? 1)
      })
    })
  }
}
