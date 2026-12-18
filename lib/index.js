/**
 * dsh-turn-notify —— 一轮任务结束时发 macOS 通知（复用 DSHNotify 通知通道）。
 * 只观察 session/event，不参与任何决策；子 agent 的会话不提醒。
 */
import { spawn } from 'node:child_process'

const NOTIFIER = '/usr/local/bin/terminal-notifier'
const TITLE = 'DeepSeek Harness'

function sessionTitle(session) {
  const header = session?.header ?? {}
  return header.title || session?.title || header.workspaceName || '当前任务'
}

function isSubagent(session) {
  const header = session?.header ?? {}
  return header.origin === 'subagent' || header.parentSession != null || header.parentId != null ||
    header.agentType === 'subagent'
}

function notify(subtitle, body) {
  try {
    const child = spawn(NOTIFIER, [
      '-title', TITLE,
      '-subtitle', subtitle,
      '-message', String(body).slice(0, 160),
      '-sound', 'Glass',
      '-activate', 'com.deepseek.dsh',
    ], { stdio: 'ignore', detached: true })
    child.on('error', () => {})
    child.unref()
  } catch {
    /* 通知失败不影响主流程 */
  }
}

export function apply(ctx) {
  ctx.on('session/event', (session, event) => {
    try {
      if (event?.type !== 'turn/end') return
      if (isSubagent(session)) return
      const reason = event?.data?.reason ?? {}
      const done = reason.kind === 'completed'
      notify(done ? '✅ 任务完成' : '⛔ 任务中断', sessionTitle(session))
    } catch {
      /* 忽略 */
    }
  })

  // 提问待回答：ask_user_question / 计划评审等，都会走这个瀑布事件
  ctx.on('user-questions/request', (request, next) => {
    try {
      const questions = request?.questions ?? []
      const first = questions[0]
      const head = first?.header || first?.question || '需要你确认'
      notify('❓ 等你回答', String(head).slice(0, 120))
    } catch {
      /* 忽略 */
    }
    return next()
  })
}

export default { apply }
