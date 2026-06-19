import type { FleetCardData } from '@/types'
import { MapPin, Calendar, Users, Banknote, Store, CheckCircle2, Clock, AlertTriangle } from 'lucide-react'

interface Props {
  data: FleetCardData
}

export default function CompletionCard({ data }: Props) {
  const { fleet, players } = data
  const confirmed = players.filter(p => p.status === 'confirmed')
  const waitlist = players.filter(p => p.status === 'waitlist')
  const totalDeposit = confirmed.filter(p => p.depositPaid).length
  const totalUnpaid = confirmed.length - totalDeposit

  return (
    <div className="bg-gradient-to-br from-zinc-800 to-zinc-900 border border-emerald-500/30 rounded-2xl overflow-hidden shadow-lg shadow-emerald-500/10">
      <div className="bg-gradient-to-r from-emerald-600/30 to-teal-600/30 px-5 py-3 border-b border-emerald-500/20">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            🎉 成车汇总 — {fleet.scriptName}
          </h3>
          <span className="text-xs font-medium text-emerald-400 flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" /> 已成车
          </span>
        </div>
      </div>

      <div className="px-5 py-4 space-y-4">
        <div className="grid grid-cols-2 gap-2 text-sm">
          <div className="flex items-center gap-2 text-zinc-300">
            <MapPin className="w-3.5 h-3.5 text-emerald-400" />
            <span>{fleet.city}</span>
          </div>
          <div className="flex items-center gap-2 text-zinc-300">
            <Calendar className="w-3.5 h-3.5 text-emerald-400" />
            <span>{fleet.date}</span>
          </div>
          <div className="flex items-center gap-2 text-zinc-300">
            <Users className="w-3.5 h-3.5 text-emerald-400" />
            <span>{confirmed.length}人满车</span>
          </div>
          <div className="flex items-center gap-2 text-zinc-300">
            <Banknote className="w-3.5 h-3.5 text-emerald-400" />
            <span>¥{fleet.price}/人</span>
          </div>
          <div className="flex items-center gap-2 text-zinc-300 col-span-2">
            <Store className="w-3.5 h-3.5 text-emerald-400" />
            <span>{fleet.store}</span>
          </div>
        </div>

        <div className="border-t border-zinc-700 pt-3">
          <p className="text-xs text-emerald-300 font-medium mb-2">📋 最终名单</p>
          <div className="space-y-1.5">
            {confirmed.map((p, i) => (
              <div key={p.id} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] flex items-center justify-center font-bold">
                    {i + 1}
                  </span>
                  <span className="text-white">{p.nickname}</span>
                  <span className="text-[10px] text-zinc-400">{p.genderPref}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-300">
                    {p.acceptedRoles}
                  </span>
                  <span className="text-[10px] text-zinc-500">{p.experience}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="border-t border-zinc-700 pt-3">
          <p className="text-xs text-emerald-300 font-medium mb-2">💰 费用说明</p>
          <div className="text-sm text-zinc-300 space-y-1">
            <p>总费用：¥{fleet.price * confirmed.length}</p>
            <p>已付定金：{totalDeposit}人 · 未付：{totalUnpaid}人</p>
          </div>
        </div>

        {waitlist.length > 0 && (
          <div className="border-t border-zinc-700 pt-3">
            <p className="text-xs text-amber-300 font-medium mb-1">📋 候补名单</p>
            <div className="flex flex-wrap gap-1.5">
              {waitlist.map(p => (
                <span key={p.id} className="text-xs px-2 py-0.5 bg-zinc-700 rounded-full text-zinc-400">
                  {p.nickname}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="border-t border-zinc-700 pt-3">
          <p className="text-xs text-amber-300 font-medium mb-2">📌 注意事项</p>
          <div className="text-xs text-zinc-400 space-y-1">
            <p className="flex items-center gap-1.5">
              <Clock className="w-3 h-3 text-amber-400" />
              请提前15分钟到店，逾期不等
            </p>
            <p className="flex items-center gap-1.5">
              <AlertTriangle className="w-3 h-3 text-amber-400" />
              成车后退出需自行找替补，定金不退
            </p>
            <p className="flex items-center gap-1.5">
              <AlertTriangle className="w-3 h-3 text-amber-400" />
              请遵守店铺规则，文明游戏
            </p>
            {fleet.signupQuestion !== '无' && (
              <p className="flex items-center gap-1.5">
                <AlertTriangle className="w-3 h-3 text-amber-400" />
                报名问题：{fleet.signupQuestion}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
