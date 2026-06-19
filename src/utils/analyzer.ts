import type { Fleet, Player, GapInfo } from '@/types'

const ROLE_CATEGORIES = ['情感', '推理', '恐怖', '欢乐', '机制', '阵营', '还原', '沉浸']

export function analyzeGaps(fleet: Fleet, players: Player[]): GapInfo[] {
  const gaps: GapInfo[] = []
  const confirmed = players.filter(p => p.status === 'confirmed')
  const totalGap = fleet.totalSlots - confirmed.length

  if (totalGap > 0) {
    gaps.push({
      type: 'total',
      description: `还差 ${totalGap} 名玩家`,
      count: totalGap,
    })
  }

  const roleCoverage: Record<string, number> = {}
  for (const role of ROLE_CATEGORIES) {
    roleCoverage[role] = 0
  }

  for (const player of confirmed) {
    const roles = player.acceptedRoles.split(/[\/、,，]/).map(r => r.trim()).filter(Boolean)
    for (const role of roles) {
      for (const cat of ROLE_CATEGORIES) {
        if (role.includes(cat)) {
          roleCoverage[cat]++
        }
      }
    }
  }

  const roleGaps: string[] = []
  for (const [role, count] of Object.entries(roleCoverage)) {
    if (count === 0 && totalGap > 0) {
      roleGaps.push(`无人可接受${role}位`)
    }
  }

  if (roleGaps.length > 0) {
    gaps.push({
      type: 'role',
      description: roleGaps.join('；'),
      count: roleGaps.length,
    })
  }

  const genderCount: Record<string, number> = { '男': 0, '女': 0, '反串': 0 }
  for (const player of confirmed) {
    const pref = player.genderPref
    if (pref.includes('反串')) {
      genderCount['反串']++
    }
    if (pref.includes('男')) {
      genderCount['男']++
    }
    if (pref.includes('女')) {
      genderCount['女']++
    }
  }

  const halfSlots = Math.ceil(fleet.totalSlots / 2)
  if (totalGap > 0) {
    const femaleGap = Math.max(0, halfSlots - genderCount['女'] - genderCount['反串'])
    const maleGap = Math.max(0, halfSlots - genderCount['男'] - genderCount['反串'])
    const crossplayNeeded = Math.max(femaleGap, maleGap) - Math.min(femaleGap, maleGap)

    const genderIssues: string[] = []
    if (femaleGap > 0 && genderCount['反串'] === 0) {
      genderIssues.push(`缺 ${femaleGap} 名女性位`)
    }
    if (crossplayNeeded > 0 && totalGap > 0) {
      genderIssues.push(`需 ${Math.min(crossplayNeeded, totalGap)} 名可反串玩家`)
    }

    if (genderIssues.length > 0) {
      gaps.push({
        type: 'gender',
        description: genderIssues.join('；'),
        count: genderIssues.length,
      })
    }
  }

  return gaps
}

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
}
