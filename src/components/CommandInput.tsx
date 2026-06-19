import { useState, useRef, useEffect } from 'react'
import { Send } from 'lucide-react'

const QUICK_COMMANDS = [
  { label: '🚗 开车', command: '#开车 上海 年轮 2026-07-01 6 128 谜雾馆 有无情感本经验?' },
  { label: '📝 报名', command: '#报名 ' },
  { label: '📋 候补', command: '#候补 ' },
  { label: '🚫 踢人', command: '#踢人 ' },
  { label: '🔒 锁车', command: '#锁车 ' },
  { label: '🕐 改时间', command: '#改时间 ' },
  { label: '👋 退出', command: '#退出 ' },
  { label: '👁 查看', command: '#查看' },
  { label: '📖 帮助', command: '#帮助' },
]

interface Props {
  onSend: (input: string) => void
}

export default function CommandInput({ onSend }: Props) {
  const [input, setInput] = useState('')
  const [showQuick, setShowQuick] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  const handleSend = () => {
    const trimmed = input.trim()
    if (!trimmed) return
    onSend(trimmed)
    setInput('')
    setShowQuick(false)
    inputRef.current?.focus()
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleQuickCommand = (command: string) => {
    setInput(command)
    setShowQuick(false)
    inputRef.current?.focus()
  }

  return (
    <div className="border-t border-zinc-700/50 bg-zinc-900/95 backdrop-blur-sm">
      <div className={`transition-all duration-300 ${showQuick ? 'max-h-48' : 'max-h-0'} overflow-hidden`}>
        <div className="px-4 py-2 flex flex-wrap gap-1.5 border-b border-zinc-700/30">
          {QUICK_COMMANDS.map(cmd => (
            <button
              key={cmd.label}
              onClick={() => handleQuickCommand(cmd.command)}
              className="px-2.5 py-1 text-xs bg-zinc-800 hover:bg-purple-500/20 border border-zinc-600 hover:border-purple-500/40 rounded-full text-zinc-300 hover:text-purple-200 transition-all duration-200"
            >
              {cmd.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-2 px-4 py-3">
        <button
          onClick={() => setShowQuick(!showQuick)}
          className={`px-2.5 py-1.5 text-xs font-medium rounded-full border transition-all duration-200 ${
            showQuick
              ? 'bg-purple-500/20 border-purple-500/40 text-purple-300'
              : 'bg-zinc-800 border-zinc-600 text-zinc-400 hover:text-purple-300 hover:border-purple-500/30'
          }`}
        >
          ⚡ 指令
        </button>
        <div className="flex-1 relative">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="输入指令（以 # 开头）或消息..."
            className="w-full bg-zinc-800 border border-zinc-600 rounded-xl px-4 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/30 transition-all"
          />
          {input.startsWith('#') && (
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-purple-400 font-medium">
              指令模式
            </span>
          )}
        </div>
        <button
          onClick={handleSend}
          disabled={!input.trim()}
          className="p-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 rounded-xl text-white hover:from-purple-500 hover:to-indigo-500 disabled:opacity-30 disabled:cursor-not-allowed transition-all duration-200 shadow-lg shadow-purple-500/20"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}
