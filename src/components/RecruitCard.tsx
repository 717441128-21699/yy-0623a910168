import type { FleetCardData } from '@/types'
import { MapPin, Calendar, Users, Banknote, Store, MessageCircleQuestion } from 'lucide-react'

interface Props {
  data: FleetCardData
}

export default function RecruitCard({ data }: Props) {
  const { fleet, players, gaps } = data
  const confirmed = players.filter(p => p.status === 'confirmed')
  const waitlist = players.filter(p => p.status === 'waitlist')

  const statusConfig = {
    recruiting: { emoji: '🟢', label: '招募中', color: 'text-emerald-400' },
    locked: { emoji: '🔒', label: '已锁车', color: 'text-orange-400' },
    completed: { emoji: '✅', label: '已成车', color: 'text-blue-400' },
  }
  const status = statusConfig[fleet.status]

  return (
    <div className="bg-gradient-to-br from-zinc-800 to-zinc-900 border border-purple-500/30 rounded-2xl overflow-hidden shadow-lg shadow-purple-500/5">
      <div className="bg-gradient-to-r from-purple-600/30 to-indigo-600/30 px-5 py-3 border-b border-purple-500/20">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            🚗 {fleet.scriptName}
          </h3>
          <span className={`text-xs font-medium ${status.color} flex items-center gap-1`}>
            {status.emoji} {status.label}
          </span>
        </div>
        <p className="text-xs text-purple-300 mt-1">车队ID：{fleet.id}</p>
      </div>

      <div className="px-5 py-4 space-y-2.5">
        <div className="grid grid-cols-2 gap-2 text-sm">
          <div className="flex items-center gap-2 text-zinc-300">
            <MapPin className="w-3.5 h-3.5 text-purple-400" />
            <span>{fleet.city}</span>
          </div>
          <div className="flex items-center gap-2 text-zinc-300">
            <Calendar className="w-3.5 h-3.5 text-purple-400" />
            <span>{fleet.date}</span>
          </div>
          <div className="flex items-center gap-2 text-zinc-300">
            <Users className="w-3.5 h-3.5 text-purple-400" />
            <span>{confirmed.length}/{fleet.totalSlots}人</span>
          </div>
          <div className="flex items-center gap-2 text-zinc-300">
            <Banknote className="w-3.5 h-3.5 text-purple-400" />
            <span>¥{fleet.price}/人</span>
          </div>
          <div className="flex items-center gap-2 text-zinc-300 col-span-2">
            <Store className="w-3.5 h-3.5 text-purple-400" />
            <span>{fleet.store}</span>
          </div>
          {fleet.signupQuestion !== '无' && (
            <div className="flex items-center gap-2 text-zinc-300 col-span-2">
              <MessageCircleQuestion className="w-3.5 h-3.5 text-purple-400" />
              <span>报名问题：{fleet.signupQuestion}</span>
            </div>
          )}
        </div>

        <div className="w-full bg-zinc-700 rounded-full h-2 mt-3">
          <div
            className="bg-gradient-to-r from-purple-500 to-indigo-500 h-2 rounded-full transition-all duration-500"
            style={{ width: `${Math.min(100, (confirmed.length / fleet.totalSlots) * 100)}%` }}
          />
        </div>

        {confirmed.length > 0 && (
          <div className="mt-3">
            <p className="text-xs text-zinc-400 mb-2">已报名玩家：</p>
            <div className="flex flex-wrap gap-1.5">
              {confirmed.map(p => (
                <span
                  key={p.id}
                  className="inline-flex items-center gap-1 px-2 py-0.5 bg-purple-500/20 border border-purple-500/30 rounded-full text-xs text-purple-200"
                >
                  {p.nickname}
                  {p.depositPaid && <span className="text-emerald-400">💰</span>}
                </span>
              ))}
            </div>
          </div>
        )}

        {waitlist.length > 0 && (
          <div className="mt-2">
            <p className="text-xs text-zinc-400 mb-2">候补玩家：</p>
            <div className="flex flex-wrap gap-1.5">
              {waitlist.map(p => (
                <span
                  key={p.id}
                  className="inline-flex items-center px-2 py-0.5 bg-zinc-700 border border-zinc-600 rounded-full text-xs text-zinc-400"
                >
                  {p.nickname}
                </span>
              ))}
            </div>
          </div>
        )}

        {gaps.length > 0 && (
          <div className="mt-3 p-3 bg-orange-500/10 border border-orange-500/20 rounded-xl">
            <p className="text-xs text-orange-300 font-medium mb-1.5">⚠️ 缺口提示</p>
            {gaps.map((gap, i) => (
              <p key={i} className="text-xs text-orange-200/80">{gap.description}</p>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
