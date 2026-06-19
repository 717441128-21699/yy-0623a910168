import type { Fleet, Player } from '@/types'
import { MapPin, Calendar, Users, Banknote, Store, Shield, UserMinus, Lock, Clock, ArrowRight } from 'lucide-react'

interface Props {
  fleet: Fleet
  players: Player[]
  onKick: (fleetId: string, nickname: string) => void
  onWaitlist: (fleetId: string, nickname: string) => void
  onLock: (fleetId: string) => void
  onReschedule: (fleetId: string) => void
}

export default function FleetDetail({ fleet, players, onKick, onWaitlist, onLock, onReschedule }: Props) {
  const confirmed = players.filter(p => p.status === 'confirmed')
  const waitlist = players.filter(p => p.status === 'waitlist')

  const statusConfig = {
    recruiting: { emoji: '🟢', label: '招募中', bg: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' },
    locked: { emoji: '🔒', label: '已锁车', bg: 'bg-orange-500/10 border-orange-500/30 text-orange-400' },
    completed: { emoji: '✅', label: '已成车', bg: 'bg-blue-500/10 border-blue-500/30 text-blue-400' },
  }
  const status = statusConfig[fleet.status]

  return (
    <div className="bg-zinc-800/60 border border-zinc-700/50 rounded-2xl overflow-hidden">
      <div className="px-5 py-4 border-b border-zinc-700/50 flex items-center justify-between">
        <div>
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            🚗 {fleet.scriptName}
          </h3>
          <p className="text-xs text-zinc-500 mt-0.5">车队ID：{fleet.id}</p>
        </div>
        <span className={`text-xs font-medium px-2.5 py-1 rounded-full border ${status.bg}`}>
          {status.emoji} {status.label}
        </span>
      </div>

      <div className="px-5 py-4 space-y-3">
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
          <div className="flex items-center gap-2 text-zinc-300">
            <MapPin className="w-4 h-4 text-purple-400" /> {fleet.city}
          </div>
          <div className="flex items-center gap-2 text-zinc-300">
            <Calendar className="w-4 h-4 text-purple-400" /> {fleet.date}
          </div>
          <div className="flex items-center gap-2 text-zinc-300">
            <Users className="w-4 h-4 text-purple-400" /> {confirmed.length}/{fleet.totalSlots}人
          </div>
          <div className="flex items-center gap-2 text-zinc-300">
            <Banknote className="w-4 h-4 text-purple-400" /> ¥{fleet.price}/人
          </div>
          <div className="flex items-center gap-2 text-zinc-300 col-span-2">
            <Store className="w-4 h-4 text-purple-400" /> {fleet.store}
          </div>
        </div>

        <div className="w-full bg-zinc-700 rounded-full h-2">
          <div
            className="bg-gradient-to-r from-purple-500 to-indigo-500 h-2 rounded-full transition-all duration-500"
            style={{ width: `${Math.min(100, (confirmed.length / fleet.totalSlots) * 100)}%` }}
          />
        </div>

        {confirmed.length > 0 && (
          <div className="border-t border-zinc-700/50 pt-3">
            <p className="text-xs text-zinc-400 mb-2 font-medium">✅ 已确认玩家</p>
            <div className="space-y-1.5">
              {confirmed.map((p, i) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between bg-zinc-800/50 rounded-lg px-3 py-2"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-purple-500/20 text-purple-300 text-xs flex items-center justify-center font-bold">
                      {i + 1}
                    </span>
                    <div>
                      <span className="text-sm text-white">{p.nickname}</span>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-700 text-zinc-400">
                          {p.genderPref}
                        </span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-300">
                          {p.acceptedRoles}
                        </span>
                        <span className="text-[10px] text-zinc-500">{p.experience}</span>
                        {p.depositPaid && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400">
                            已付定金
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  {fleet.status === 'recruiting' && (
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => onWaitlist(fleet.id, p.nickname)}
                        className="p-1.5 rounded-lg hover:bg-amber-500/20 text-zinc-500 hover:text-amber-400 transition-colors"
                        title="移至候补"
                      >
                        <Shield className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => onKick(fleet.id, p.nickname)}
                        className="p-1.5 rounded-lg hover:bg-red-500/20 text-zinc-500 hover:text-red-400 transition-colors"
                        title="踢出车队"
                      >
                        <UserMinus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {waitlist.length > 0 && (
          <div className="border-t border-zinc-700/50 pt-3">
            <p className="text-xs text-zinc-400 mb-2 font-medium">📋 候补玩家</p>
            <div className="space-y-1.5">
              {waitlist.map(p => (
                <div
                  key={p.id}
                  className="flex items-center justify-between bg-zinc-800/30 rounded-lg px-3 py-2"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-zinc-400">{p.nickname}</span>
                    <span className="text-[10px] text-zinc-600">{p.genderPref}</span>
                  </div>
                  {fleet.status === 'recruiting' && (
                    <button
                      onClick={() => onKick(fleet.id, p.nickname)}
                      className="p-1.5 rounded-lg hover:bg-red-500/20 text-zinc-600 hover:text-red-400 transition-colors"
                    >
                      <UserMinus className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {fleet.status === 'recruiting' && (
          <div className="border-t border-zinc-700/50 pt-3 flex flex-wrap gap-2">
            <button
              onClick={() => onLock(fleet.id)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs bg-orange-500/10 border border-orange-500/30 rounded-lg text-orange-400 hover:bg-orange-500/20 transition-colors"
            >
              <Lock className="w-3.5 h-3.5" /> 锁车
            </button>
            <button
              onClick={() => onReschedule(fleet.id)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs bg-blue-500/10 border border-blue-500/30 rounded-lg text-blue-400 hover:bg-blue-500/20 transition-colors"
            >
              <Clock className="w-3.5 h-3.5" /> 改时间
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
