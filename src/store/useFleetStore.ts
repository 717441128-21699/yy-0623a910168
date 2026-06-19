import { create } from 'zustand'
import type { Fleet, Player, ChatMessage, GapInfo, FleetCardData } from '@/types'
import { parseCommand } from '@/utils/parser'
import { analyzeGaps, generateId } from '@/utils/analyzer'

interface FleetStore {
  fleets: Fleet[]
  players: Player[]
  messages: ChatMessage[]
  currentRole: 'admin' | 'player'
  sidebarOpen: boolean

  setCurrentRole: (role: 'admin' | 'player') => void
  toggleSidebar: () => void
  processCommand: (input: string) => void

  _addMessage: (msg: ChatMessage) => void
  _createFleet: (params: string[]) => void
  _signupPlayer: (params: string[]) => void
  _waitlistPlayer: (params: string[]) => void
  _kickPlayer: (params: string[]) => void
  _lockFleet: (params: string[]) => void
  _rescheduleFleet: (params: string[]) => void
  _quitFleet: (params: string[]) => void
  _viewFleet: (params: string[]) => void
  _showHelp: () => void
}

function now(): string {
  return new Date().toLocaleString('zh-CN')
}

function buildCardData(fleet: Fleet, players: Player[]): FleetCardData {
  const fleetPlayers = players.filter(p => p.fleetId === fleet.id)
  return {
    fleet,
    players: fleetPlayers,
    gaps: analyzeGaps(fleet, fleetPlayers),
  }
}

export const useFleetStore = create<FleetStore>((set, get) => ({
  fleets: [],
  players: [],
  messages: [
    {
      id: generateId(),
      type: 'system',
      content: '🎭 欢迎来到剧本杀车队招募助手！发送 #帮助 查看所有指令，管理员发送 #开车 开始组车',
      sender: 'assistant',
      timestamp: now(),
    },
  ],
  currentRole: 'admin',
  sidebarOpen: true,

  setCurrentRole: (role) => set({ currentRole: role }),
  toggleSidebar: () => set(s => ({ sidebarOpen: !s.sidebarOpen })),

  _addMessage: (msg) => set(s => ({ messages: [...s.messages, msg] })),

  processCommand: (input) => {
    const parsed = parseCommand(input)
    const role = get().currentRole

    const userMsg: ChatMessage = {
      id: generateId(),
      type: 'command',
      content: input,
      sender: role,
      timestamp: now(),
    }
    set(s => ({ messages: [...s.messages, userMsg] }))

    switch (parsed.type) {
      case 'drive':
        get()._createFleet(parsed.params)
        break
      case 'signup':
        get()._signupPlayer(parsed.params)
        break
      case 'waitlist':
        get()._waitlistPlayer(parsed.params)
        break
      case 'kick':
        get()._kickPlayer(parsed.params)
        break
      case 'lock':
        get()._lockFleet(parsed.params)
        break
      case 'reschedule':
        get()._rescheduleFleet(parsed.params)
        break
      case 'quit':
        get()._quitFleet(parsed.params)
        break
      case 'view':
        get()._viewFleet(parsed.params)
        break
      case 'help':
        get()._showHelp()
        break
      default:
        get()._addMessage({
          id: generateId(),
          type: 'bot',
          content: '⚠️ 无法识别的指令。发送 #帮助 查看所有可用指令',
          sender: 'assistant',
          timestamp: now(),
        })
    }
  },

  _createFleet: (params) => {
    if (params.length < 6) {
      get()._addMessage({
        id: generateId(),
        type: 'bot',
        content: '⚠️ 格式错误！正确格式：#开车 城市 本名 日期 人数 价格 店铺 [报名问题]\n示例：#开车 上海 年轮 2026-07-01 6 128 谜雾馆 有无情感本经验?',
        sender: 'assistant',
        timestamp: now(),
      })
      return
    }

    const fleetId = generateId().slice(0, 4).toUpperCase()
    const fleet: Fleet = {
      id: fleetId,
      city: params[0],
      scriptName: params[1],
      date: params[2],
      totalSlots: parseInt(params[3]) || 6,
      price: parseInt(params[4]) || 0,
      store: params[5],
      signupQuestion: params.slice(6).join(' ') || '无',
      status: 'recruiting',
      createdAt: now(),
    }

    set(s => ({ fleets: [...s.fleets, fleet] }))

    const cardData = buildCardData(fleet, [])
    get()._addMessage({
      id: generateId(),
      type: 'bot',
      content: '',
      sender: 'assistant',
      timestamp: now(),
      fleetId: fleetId,
      cardData,
    })
  },

  _signupPlayer: (params) => {
    if (params.length < 6) {
      get()._addMessage({
        id: generateId(),
        type: 'bot',
        content: '⚠️ 格式错误！正确格式：#报名 车队ID 昵称 性别倾向 经验 雷点 定金 可接受角色\n示例：#报名 A1B2 小紫 女/反串 10本+ 不接受恐怖 已付 情感/推理',
        sender: 'assistant',
        timestamp: now(),
      })
      return
    }

    const fleetId = params[0]
    const fleet = get().fleets.find(f => f.id === fleetId)
    if (!fleet) {
      get()._addMessage({
        id: generateId(),
        type: 'bot',
        content: `⚠️ 未找到车队 ${fleetId}，请检查车队ID`,
        sender: 'assistant',
        timestamp: now(),
      })
      return
    }

    if (fleet.status === 'locked') {
      get()._addMessage({
        id: generateId(),
        type: 'bot',
        content: `🚫 车队 ${fleetId}（${fleet.scriptName}）已锁车，无法继续报名`,
        sender: 'assistant',
        timestamp: now(),
      })
      return
    }

    const nickname = params[1]
    const existing = get().players.find(p => p.fleetId === fleetId && p.nickname === nickname && p.status !== 'kicked')
    if (existing) {
      get()._addMessage({
        id: generateId(),
        type: 'bot',
        content: `⚠️ 玩家「${nickname}」已在该车队中`,
        sender: 'assistant',
        timestamp: now(),
      })
      return
    }

    const confirmedCount = get().players.filter(p => p.fleetId === fleetId && p.status === 'confirmed').length
    const playerStatus: Player['status'] = confirmedCount >= fleet.totalSlots ? 'waitlist' : 'confirmed'

    const player: Player = {
      id: generateId(),
      fleetId,
      nickname,
      genderPref: params[2] || '不限',
      experience: params[3] || '未说明',
      triggers: params[4] || '无',
      depositPaid: params[5] === '已付',
      acceptedRoles: params[6] || '不限',
      status: playerStatus,
      signedUpAt: now(),
    }

    set(s => ({ players: [...s.players, player] }))

    const updatedFleet = { ...fleet }
    const updatedPlayers = get().players.filter(p => p.fleetId === fleetId)
    const cardData = buildCardData(updatedFleet, updatedPlayers)

    const statusText = playerStatus === 'confirmed' ? '✅ 报名成功' : '📋 已加入候补名单'
    get()._addMessage({
      id: generateId(),
      type: 'bot',
      content: `${statusText}！玩家「${nickname}」已加入车队 ${fleetId}（${fleet.scriptName}）`,
      sender: 'assistant',
      timestamp: now(),
      fleetId,
      cardData,
    })

    if (playerStatus === 'confirmed') {
      const newConfirmedCount = updatedPlayers.filter(p => p.status === 'confirmed').length
      if (newConfirmedCount >= fleet.totalSlots) {
        const fullCardData = buildCardData(updatedFleet, updatedPlayers)
        get()._addMessage({
          id: generateId(),
          type: 'bot',
          content: '',
          sender: 'assistant',
          timestamp: now(),
          fleetId,
          cardData: fullCardData,
          isCompletionCard: true,
        })
      }
    }
  },

  _waitlistPlayer: (params) => {
    if (params.length < 2) {
      get()._addMessage({
        id: generateId(),
        type: 'bot',
        content: '⚠️ 格式错误！正确格式：#候补 车队ID 玩家昵称',
        sender: 'assistant',
        timestamp: now(),
      })
      return
    }

    const [fleetId, nickname] = params
    const player = get().players.find(p => p.fleetId === fleetId && p.nickname === nickname && p.status === 'confirmed')
    if (!player) {
      get()._addMessage({
        id: generateId(),
        type: 'bot',
        content: `⚠️ 未找到车队 ${fleetId} 中的确认玩家「${nickname}」`,
        sender: 'assistant',
        timestamp: now(),
      })
      return
    }

    set(s => ({
      players: s.players.map(p =>
        p.id === player.id ? { ...p, status: 'waitlist' as const } : p
      ),
    }))

    const fleet = get().fleets.find(f => f.id === fleetId)!
    const updatedPlayers = get().players.filter(p => p.fleetId === fleetId)
    const cardData = buildCardData(fleet, updatedPlayers)

    get()._addMessage({
      id: generateId(),
      type: 'bot',
      content: `📋 玩家「${nickname}」已移至候补名单`,
      sender: 'assistant',
      timestamp: now(),
      fleetId,
      cardData,
    })
  },

  _kickPlayer: (params) => {
    if (params.length < 2) {
      get()._addMessage({
        id: generateId(),
        type: 'bot',
        content: '⚠️ 格式错误！正确格式：#踢人 车队ID 玩家昵称',
        sender: 'assistant',
        timestamp: now(),
      })
      return
    }

    const [fleetId, nickname] = params
    const player = get().players.find(p => p.fleetId === fleetId && p.nickname === nickname && p.status !== 'kicked')
    if (!player) {
      get()._addMessage({
        id: generateId(),
        type: 'bot',
        content: `⚠️ 未找到车队 ${fleetId} 中的玩家「${nickname}」`,
        sender: 'assistant',
        timestamp: now(),
      })
      return
    }

    set(s => ({
      players: s.players.map(p =>
        p.id === player.id ? { ...p, status: 'kicked' as const } : p
      ),
    }))

    const fleet = get().fleets.find(f => f.id === fleetId)!
    const updatedPlayers = get().players.filter(p => p.fleetId === fleetId)
    const cardData = buildCardData(fleet, updatedPlayers)

    let extraMsg = ''
    const waitlistPlayer = updatedPlayers.find(p => p.status === 'waitlist')
    if (waitlistPlayer) {
      extraMsg = `\n📢 候补玩家「${waitlistPlayer.nickname}」现在可以上车！`
    }

    get()._addMessage({
      id: generateId(),
      type: 'bot',
      content: `🚫 玩家「${nickname}」已从车队 ${fleetId} 移除${extraMsg}`,
      sender: 'assistant',
      timestamp: now(),
      fleetId,
      cardData,
    })
  },

  _lockFleet: (params) => {
    if (params.length < 1) {
      get()._addMessage({
        id: generateId(),
        type: 'bot',
        content: '⚠️ 格式错误！正确格式：#锁车 车队ID',
        sender: 'assistant',
        timestamp: now(),
      })
      return
    }

    const fleetId = params[0]
    const fleet = get().fleets.find(f => f.id === fleetId)
    if (!fleet) {
      get()._addMessage({
        id: generateId(),
        type: 'bot',
        content: `⚠️ 未找到车队 ${fleetId}`,
        sender: 'assistant',
        timestamp: now(),
      })
      return
    }

    set(s => ({
      fleets: s.fleets.map(f =>
        f.id === fleetId ? { ...f, status: 'locked' as const } : f
      ),
    }))

    const updatedFleet = get().fleets.find(f => f.id === fleetId)!
    const updatedPlayers = get().players.filter(p => p.fleetId === fleetId)
    const cardData = buildCardData(updatedFleet, updatedPlayers)

    get()._addMessage({
      id: generateId(),
      type: 'bot',
      content: '',
      sender: 'assistant',
      timestamp: now(),
      fleetId,
      cardData,
      isCompletionCard: true,
    })
  },

  _rescheduleFleet: (params) => {
    if (params.length < 2) {
      get()._addMessage({
        id: generateId(),
        type: 'bot',
        content: '⚠️ 格式错误！正确格式：#改时间 车队ID 新日期',
        sender: 'assistant',
        timestamp: now(),
      })
      return
    }

    const [fleetId, newDate] = params
    const fleet = get().fleets.find(f => f.id === fleetId)
    if (!fleet) {
      get()._addMessage({
        id: generateId(),
        type: 'bot',
        content: `⚠️ 未找到车队 ${fleetId}`,
        sender: 'assistant',
        timestamp: now(),
      })
      return
    }

    const oldDate = fleet.date
    set(s => ({
      fleets: s.fleets.map(f =>
        f.id === fleetId ? { ...f, date: newDate } : f
      ),
    }))

    const updatedFleet = get().fleets.find(f => f.id === fleetId)!
    const updatedPlayers = get().players.filter(p => p.fleetId === fleetId)
    const cardData = buildCardData(updatedFleet, updatedPlayers)

    get()._addMessage({
      id: generateId(),
      type: 'bot',
      content: `🕐 车队 ${fleetId}（${fleet.scriptName}）时间已从 ${oldDate} 改为 ${newDate}`,
      sender: 'assistant',
      timestamp: now(),
      fleetId,
      cardData,
    })
  },

  _quitFleet: (params) => {
    if (params.length < 1) {
      get()._addMessage({
        id: generateId(),
        type: 'bot',
        content: '⚠️ 格式错误！正确格式：#退出 车队ID',
        sender: 'assistant',
        timestamp: now(),
      })
      return
    }

    const fleetId = params[0]
    const fleet = get().fleets.find(f => f.id === fleetId)
    if (!fleet) {
      get()._addMessage({
        id: generateId(),
        type: 'bot',
        content: `⚠️ 未找到车队 ${fleetId}`,
        sender: 'assistant',
        timestamp: now(),
      })
      return
    }

    const nickname = params[1] || '匿名玩家'
    const player = get().players.find(p => p.fleetId === fleetId && p.nickname === nickname && p.status === 'confirmed')
    if (!player) {
      get()._addMessage({
        id: generateId(),
        type: 'bot',
        content: `⚠️ 未找到车队 ${fleetId} 中的确认玩家「${nickname}」`,
        sender: 'assistant',
        timestamp: now(),
      })
      return
    }

    set(s => ({
      players: s.players.map(p =>
        p.id === player.id ? { ...p, status: 'kicked' as const } : p
      ),
    }))

    const updatedPlayers = get().players.filter(p => p.fleetId === fleetId)
    const cardData = buildCardData(fleet, updatedPlayers)

    let extraMsg = ''
    const waitlistPlayer = updatedPlayers.find(p => p.status === 'waitlist')
    if (waitlistPlayer) {
      extraMsg = `\n📢 候补玩家「${waitlistPlayer.nickname}」现在可以上车！`
    }

    get()._addMessage({
      id: generateId(),
      type: 'bot',
      content: `👋 玩家「${nickname}」已退出车队 ${fleetId}${extraMsg}`,
      sender: 'assistant',
      timestamp: now(),
      fleetId,
      cardData,
    })
  },

  _viewFleet: (params) => {
    const fleetId = params[0]
    if (!fleetId) {
      const fleets = get().fleets
      if (fleets.length === 0) {
        get()._addMessage({
          id: generateId(),
          type: 'bot',
          content: '📋 当前没有活跃车队',
          sender: 'assistant',
          timestamp: now(),
        })
        return
      }

      const list = fleets.map(f => {
        const count = get().players.filter(p => p.fleetId === f.id && p.status === 'confirmed').length
        const statusEmoji = f.status === 'recruiting' ? '🟢' : f.status === 'locked' ? '🔒' : '✅'
        return `${statusEmoji} ${f.id} | ${f.scriptName} | ${f.city} | ${f.date} | ${count}/${f.totalSlots}人 | ¥${f.price}`
      }).join('\n')

      get()._addMessage({
        id: generateId(),
        type: 'bot',
        content: `📋 当前车队列表：\n${list}`,
        sender: 'assistant',
        timestamp: now(),
      })
      return
    }

    const fleet = get().fleets.find(f => f.id === fleetId)
    if (!fleet) {
      get()._addMessage({
        id: generateId(),
        type: 'bot',
        content: `⚠️ 未找到车队 ${fleetId}`,
        sender: 'assistant',
        timestamp: now(),
      })
      return
    }

    const fleetPlayers = get().players.filter(p => p.fleetId === fleetId)
    const cardData = buildCardData(fleet, fleetPlayers)

    get()._addMessage({
      id: generateId(),
      type: 'bot',
      content: '',
      sender: 'assistant',
      timestamp: now(),
      fleetId,
      cardData,
    })
  },

  _showHelp: () => {
    const helpText = `📖 指令帮助：

🚗 #开车 城市 本名 日期 人数 价格 店铺 [报名问题]
   创建新车队，如：#开车 上海 年轮 2026-07-01 6 128 谜雾馆 有无情感本经验?

📝 #报名 车队ID 昵称 性别倾向 经验 雷点 定金 可接受角色
   报名参加车队，如：#报名 A1B2 小紫 女/反串 10本+ 不接受恐怖 已付 情感/推理

📋 #候补 车队ID 玩家昵称 — 将玩家移至候补
🚫 #踢人 车队ID 玩家昵称 — 将玩家移除车队
🔒 #锁车 车队ID — 锁定车队并输出成车汇总
🕐 #改时间 车队ID 新日期 — 修改车队时间
👋 #退出 车队ID 昵称 — 退出车队
👁 #查看 [车队ID] — 查看车队列表或详情`

    get()._addMessage({
      id: generateId(),
      type: 'bot',
      content: helpText,
      sender: 'assistant',
      timestamp: now(),
    })
  },
}))
