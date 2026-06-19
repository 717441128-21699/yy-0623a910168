import { useState } from 'react'
import { useFleetStore } from '@/store/useFleetStore'
import FleetDetail from '@/components/FleetDetail'
import { Link } from 'react-router-dom'
import { ArrowLeft, Users, Lock, CheckCircle2, Search } from 'lucide-react'

type TabType = 'recruiting' | 'locked' | 'completed'

export default function FleetManage() {
  const { fleets, players, processCommand } = useFleetStore()
  const [activeTab, setActiveTab] = useState<TabType>('recruiting')
  const [searchQuery, setSearchQuery] = useState('')

  const tabs: { key: TabType; label: string; icon: React.ReactNode; count: number }[] = [
    {
      key: 'recruiting',
      label: '招募中',
      icon: <Users className="w-3.5 h-3.5" />,
      count: fleets.filter(f => f.status === 'recruiting').length,
    },
    {
      key: 'locked',
      label: '已锁车',
      icon: <Lock className="w-3.5 h-3.5" />,
      count: fleets.filter(f => f.status === 'locked').length,
    },
    {
      key: 'completed',
      label: '已成车',
      icon: <CheckCircle2 className="w-3.5 h-3.5" />,
      count: fleets.filter(f => f.status === 'completed').length,
    },
  ]

  const filteredFleets = fleets
    .filter(f => f.status === activeTab)
    .filter(
      f =>
        !searchQuery ||
        f.scriptName.includes(searchQuery) ||
        f.city.includes(searchQuery) ||
        f.id.includes(searchQuery)
    )

  const handleKick = (fleetId: string, nickname: string) => {
    processCommand(`#踢人 ${fleetId} ${nickname}`)
  }

  const handleWaitlist = (fleetId: string, nickname: string) => {
    processCommand(`#候补 ${fleetId} ${nickname}`)
  }

  const handleLock = (fleetId: string) => {
    processCommand(`#锁车 ${fleetId}`)
  }

  const handleReschedule = (fleetId: string) => {
    const newDate = prompt('请输入新日期（格式：YYYY-MM-DD）：')
    if (newDate) {
      processCommand(`#改时间 ${fleetId} ${newDate}`)
    }
  }

  return (
    <div className="min-h-screen bg-zinc-950">
      <header className="sticky top-0 z-10 border-b border-zinc-700/50 bg-zinc-900/90 backdrop-blur-sm">
        <div className="max-w-5xl mx-auto px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link
              to="/"
              className="flex items-center gap-1.5 text-sm text-zinc-400 hover:text-purple-400 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" /> 返回大厅
            </Link>
            <h1 className="text-lg font-bold text-white">🚗 车队管理</h1>
          </div>

          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="搜索车队..."
              className="bg-zinc-800 border border-zinc-700 rounded-lg pl-9 pr-4 py-1.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500/50 w-48"
            />
          </div>
        </div>

        <div className="max-w-5xl mx-auto px-5">
          <div className="flex gap-1">
            {tabs.map(tab => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium border-b-2 transition-all ${
                  activeTab === tab.key
                    ? 'border-purple-500 text-purple-300'
                    : 'border-transparent text-zinc-500 hover:text-zinc-300'
                }`}
              >
                {tab.icon}
                {tab.label}
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                    activeTab === tab.key ? 'bg-purple-500/20 text-purple-300' : 'bg-zinc-800 text-zinc-500'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-5 py-6">
        {filteredFleets.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-4xl mb-3">
              {activeTab === 'recruiting' ? '🟢' : activeTab === 'locked' ? '🔒' : '✅'}
            </p>
            <p className="text-sm text-zinc-500">
              {searchQuery ? '没有匹配的车队' : `暂无${tabs.find(t => t.key === activeTab)?.label}的车队`}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredFleets.map(fleet => {
              const fleetPlayers = players.filter(p => p.fleetId === fleet.id)
              return (
                <FleetDetail
                  key={fleet.id}
                  fleet={fleet}
                  players={fleetPlayers}
                  onKick={handleKick}
                  onWaitlist={handleWaitlist}
                  onLock={handleLock}
                  onReschedule={handleReschedule}
                />
              )
            })}
          </div>
        )}
      </main>
    </div>
  )
}
