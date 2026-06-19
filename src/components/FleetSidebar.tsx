import { useFleetStore } from '@/store/useFleetStore'
import { Users, MapPin, Calendar, ChevronRight } from 'lucide-react'

export default function FleetSidebar() {
  const { fleets, players, sidebarOpen, toggleSidebar } = useFleetStore()

  const recruitingFleets = fleets.filter(f => f.status === 'recruiting')
  const otherFleets = fleets.filter(f => f.status !== 'recruiting')

  return (
    <>
      {!sidebarOpen && (
        <button
          onClick={toggleSidebar}
          className="fixed right-0 top-1/2 -translate-y-1/2 z-20 bg-zinc-800 border border-zinc-700 border-r-0 rounded-l-lg px-1.5 py-4 text-zinc-400 hover:text-purple-400 transition-colors"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      )}

      <div
        className={`${
          sidebarOpen ? 'w-80' : 'w-0'
        } transition-all duration-300 border-l border-zinc-700/50 bg-zinc-900/50 backdrop-blur-sm overflow-hidden flex-shrink-0`}
      >
        <div className="w-80 h-full flex flex-col">
          <div className="px-4 py-3 border-b border-zinc-700/50 flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Users className="w-4 h-4 text-purple-400" />
              车队状态
            </h3>
            <button
              onClick={toggleSidebar}
              className="text-zinc-500 hover:text-zinc-300 text-xs"
            >
              收起
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-3">
            {fleets.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-3xl mb-2">🚗</p>
                <p className="text-xs text-zinc-500">暂无活跃车队</p>
                <p className="text-xs text-zinc-600 mt-1">发送 #开车 创建新车队</p>
              </div>
            ) : (
              <>
                {recruitingFleets.length > 0 && (
                  <div>
                    <p className="text-[10px] text-emerald-400 font-medium mb-2 uppercase tracking-wider">
                      🟢 招募中
                    </p>
                    {recruitingFleets.map(fleet => {
                      const fleetPlayers = players.filter(
                        p => p.fleetId === fleet.id && p.status === 'confirmed'
                      )
                      const gap = fleet.totalSlots - fleetPlayers.length
                      const progress = (fleetPlayers.length / fleet.totalSlots) * 100

                      return (
                        <div
                          key={fleet.id}
                          className="bg-zinc-800/80 border border-purple-500/20 rounded-xl p-3 mb-2"
                        >
                          <div className="flex items-center justify-between mb-2">
                            <h4 className="text-sm font-bold text-white">
                              {fleet.scriptName}
                            </h4>
                            <span className="text-[10px] text-zinc-500">{fleet.id}</span>
                          </div>
                          <div className="flex items-center gap-3 text-[11px] text-zinc-400 mb-2">
                            <span className="flex items-center gap-1">
                              <MapPin className="w-3 h-3" /> {fleet.city}
                            </span>
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3 h-3" /> {fleet.date}
                            </span>
                          </div>
                          <div className="w-full bg-zinc-700 rounded-full h-1.5 mb-1.5">
                            <div
                              className="bg-gradient-to-r from-purple-500 to-indigo-500 h-1.5 rounded-full transition-all duration-500"
                              style={{ width: `${progress}%` }}
                            />
                          </div>
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="text-zinc-400">
                              {fleetPlayers.length}/{fleet.totalSlots}人
                            </span>
                            {gap > 0 ? (
                              <span className="text-orange-400">还差{gap}人</span>
                            ) : (
                              <span className="text-emerald-400">已满员</span>
                            )}
                          </div>
                          {fleetPlayers.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-2">
                              {fleetPlayers.map(p => (
                                <span
                                  key={p.id}
                                  className="text-[10px] px-1.5 py-0.5 bg-purple-500/15 rounded text-purple-300"
                                >
                                  {p.nickname}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      )
                    })}
                  </div>
                )}

                {otherFleets.length > 0 && (
                  <div>
                    <p className="text-[10px] text-zinc-400 font-medium mb-2 uppercase tracking-wider">
                      🔒 已锁车 / 已成车
                    </p>
                    {otherFleets.map(fleet => {
                      const fleetPlayers = players.filter(
                        p => p.fleetId === fleet.id && p.status === 'confirmed'
                      )
                      return (
                        <div
                          key={fleet.id}
                          className="bg-zinc-800/50 border border-zinc-700/50 rounded-xl p-3 mb-2 opacity-60"
                        >
                          <div className="flex items-center justify-between mb-1">
                            <h4 className="text-sm font-bold text-zinc-300">
                              {fleet.scriptName}
                            </h4>
                            <span className="text-[10px] text-zinc-500">
                              {fleet.status === 'locked' ? '🔒 已锁车' : '✅ 已成车'}
                            </span>
                          </div>
                          <p className="text-[11px] text-zinc-500">
                            {fleet.city} · {fleet.date} · {fleetPlayers.length}/{fleet.totalSlots}人
                          </p>
                        </div>
                      )
                    })}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </>
  )
}
