// 产物预览：按扩展名给 Content-Type，支持 HTTP Range（<video> 拖动进度必需）。
import { createReadStream } from 'node:fs'
import { stat } from 'node:fs/promises'
import { extname } from 'node:path'

const TYPES = {
  '.mp4': 'video/mp4',
  '.m4v': 'video/mp4',
  '.mov': 'video/quicktime',
  '.webm': 'video/webm',
  '.wav': 'audio/wav',
  '.mp3': 'audio/mpeg',
  '.m4a': 'audio/mp4',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.json': 'application/json; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.srt': 'text/plain; charset=utf-8',
  '.vtt': 'text/vtt; charset=utf-8',
}

/** 预览允许的扩展名；其余一律 415，避免把工程里的任意文件当下载口。 */
export function isPreviewable(path) {
  return Object.prototype.hasOwnProperty.call(TYPES, extname(path).toLowerCase())
}

function send(res, status, message) {
  res.statusCode = status
  res.setHeader('content-type', 'text/plain; charset=utf-8')
  res.end(message)
}

/**
 * 把一个已校验路径的文件流式回给浏览器。
 * @param {import('node:http').IncomingMessage} req
 * @param {import('node:http').ServerResponse} res
 * @param {string} absPath
 */
export async function streamFile(req, res, absPath) {
  let info
  try {
    info = await stat(absPath)
  } catch {
    send(res, 404, 'not found')
    return
  }
  if (!info.isFile()) {
    send(res, 404, 'not found')
    return
  }

  const type = TYPES[extname(absPath).toLowerCase()] || 'application/octet-stream'
  res.setHeader('content-type', type)
  res.setHeader('cache-control', 'no-store')
  res.setHeader('accept-ranges', 'bytes')

  if (req.method === 'HEAD') {
    res.statusCode = 200
    res.setHeader('content-length', String(info.size))
    res.end()
    return
  }

  const raw = String(req.headers.range || '').trim()
  if (!raw) {
    res.statusCode = 200
    res.setHeader('content-length', String(info.size))
    createReadStream(absPath).pipe(res)
    return
  }

  const match = /^bytes=(\d*)-(\d*)$/.exec(raw)
  if (!match || (match[1] === '' && match[2] === '')) {
    res.setHeader('content-range', `bytes */${info.size}`)
    send(res, 416, 'range not satisfiable')
    return
  }
  let start
  let end
  if (match[1] === '') {
    const suffix = Number(match[2])
    start = Math.max(0, info.size - suffix)
    end = info.size - 1
  } else {
    start = Number(match[1])
    end = match[2] === '' ? info.size - 1 : Math.min(Number(match[2]), info.size - 1)
  }
  if (!Number.isFinite(start) || !Number.isFinite(end) || start > end || start >= info.size) {
    res.setHeader('content-range', `bytes */${info.size}`)
    send(res, 416, 'range not satisfiable')
    return
  }

  res.statusCode = 206
  res.setHeader('content-range', `bytes ${start}-${end}/${info.size}`)
  res.setHeader('content-length', String(end - start + 1))
  createReadStream(absPath, { start, end }).pipe(res)
}
