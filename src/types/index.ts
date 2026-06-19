export interface Fleet {
  id: string
  city: string
  scriptName: string
  date: string
  totalSlots: number
  price: number
  store: string
  signupQuestion: string
  status: 'recruiting' | 'locked' | 'completed'
  createdAt: string
}

export interface Player {
  id: string
  fleetId: string
  nickname: string
  genderPref: string
  experience: string
  triggers: string
  depositPaid: boolean
  acceptedRoles: string
  status: 'confirmed' | 'waitlist' | 'kicked'
  signedUpAt: string
}

export interface GapInfo {
  type: 'total' | 'role' | 'gender'
  description: string
  count: number
}

export interface FleetCardData {
  fleet: Fleet
  players: Player[]
  gaps: GapInfo[]
}

export interface ChatMessage {
  id: string
  type: 'command' | 'bot' | 'system'
  content: string
  sender: 'admin' | 'player' | 'assistant'
  timestamp: string
  fleetId?: string
  cardData?: FleetCardData
  isCompletionCard?: boolean
}

export type FleetStatus = 'recruiting' | 'locked' | 'completed'

export interface ParsedCommand {
  type: 'drive' | 'signup' | 'waitlist' | 'kick' | 'lock' | 'reschedule' | 'quit' | 'view' | 'help' | 'unknown'
  params: string[]
  raw: string
}
