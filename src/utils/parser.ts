import type { ParsedCommand } from '@/types'

export function parseCommand(input: string): ParsedCommand {
  const trimmed = input.trim()
  if (!trimmed.startsWith('#')) {
    return { type: 'unknown', params: [trimmed], raw: trimmed }
  }

  const parts = trimmed.slice(1).split(/\s+/)
  const cmd = parts[0]
  const params = parts.slice(1)

  const commandMap: Record<string, ParsedCommand['type']> = {
    '开车': 'drive',
    '报名': 'signup',
    '候补': 'waitlist',
    '踢人': 'kick',
    '锁车': 'lock',
    '改时间': 'reschedule',
    '退出': 'quit',
    '查看': 'view',
    '帮助': 'help',
  }

  const type = commandMap[cmd] || 'unknown'
  return { type, params, raw: trimmed }
}
