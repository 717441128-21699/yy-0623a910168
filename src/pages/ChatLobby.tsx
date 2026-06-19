import { useEffect, useRef } from 'react'
import { useFleetStore } from '@/store/useFleetStore'
import ChatMessage from '@/components/ChatMessage'
import CommandInput from '@/components/CommandInput'
import FleetSidebar from '@/components/FleetSidebar'
import { MessageCircle, Users, Shield, Crown } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function ChatLobby() {
  const { messages, currentRole, setCurrentRole, processCommand } = useFleetStore()
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  return (
    <div className="flex h-screen bg-zinc-950">
      <div className="flex-1 flex flex-col min-w-0">
        <header className="flex items-center justify-between px-5 py-3 border-b border-zinc-700/50 bg-zinc-900/80 backdrop-blur-sm">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-purple-500/20">
              <MessageCircle className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-base font-bold text-white">剧本杀车队招募助手</h1>
              <p className="text-[10px] text-zinc-500">发送指令管理车队 · 无需安装任何应用</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center bg-zinc-800 rounded-xl p-0.5 border border-zinc-700">
              <button
                onClick={() => setCurrentRole('admin')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  currentRole === 'admin'
                    ? 'bg-purple-600 text-white shadow-lg'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <Crown className="w-3 h-3" /> 管理员
              </button>
              <button
                onClick={() => setCurrentRole('player')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  currentRole === 'player'
                    ? 'bg-indigo-600 text-white shadow-lg'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <Shield className="w-3 h-3" /> 玩家
              </button>
            </div>

            <Link
              to="/fleet"
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-zinc-800 border border-zinc-700 rounded-xl text-zinc-300 hover:text-purple-300 hover:border-purple-500/30 transition-all"
            >
              <Users className="w-3.5 h-3.5" /> 车队管理
            </Link>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto px-4 py-4 scroll-smooth">
          {messages.map(msg => (
            <ChatMessage key={msg.id} message={msg} />
          ))}
          <div ref={messagesEndRef} />
        </div>

        <CommandInput onSend={processCommand} />
      </div>

      <FleetSidebar />
    </div>
  )
}
