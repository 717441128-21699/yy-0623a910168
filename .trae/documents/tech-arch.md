## 1. 架构设计

```mermaid
flowchart TB
    subgraph Frontend["前端层"]
        UI["React SPA<br/>聊天界面 + 车队管理"]
        Store["Zustand 状态管理<br/>车队数据 + 聊天消息"]
    end

    subgraph Logic["业务逻辑层"]
        Parser["指令解析器<br/>识别指令类型和参数"]
        Engine["车队引擎<br/>创建/报名/调整/成车"]
        Analyzer["缺口分析器<br/>人数/角色/性别缺口"]
    end

    subgraph Data["数据层"]
        LocalStorage["LocalStorage<br/>持久化车队数据"]
    end

    UI --> Store
    Store --> Parser
    Parser --> Engine
    Engine --> Analyzer
    Engine --> LocalStorage
    Analyzer --> Store
    Store --> UI
```

本项目为纯前端应用，所有业务逻辑和数据存储均在浏览器端完成，无需后端服务。用户通过模拟聊天界面交互，所有指令在客户端解析和处理。

## 2. 技术说明

- 前端：React@18 + TypeScript + Tailwind CSS@3 + Vite
- 初始化工具：vite-init
- 后端：无（纯前端）
- 数据库：无，使用 LocalStorage 持久化 + Zustand 内存状态管理
- 状态管理：Zustand

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| / | 聊天大厅，主要交互界面，含指令输入、消息流、车队状态侧栏 |
| /fleet | 车队管理页面，展示所有车队列表和详情 |

## 4. 数据模型

### 4.1 数据模型定义

```mermaid
erDiagram
    Fleet {
        string id PK
        string city
        string scriptName
        string date
        number totalSlots
        number price
        string store
        string signupQuestion
        string status
        string createdAt
    }
    Player {
        string id PK
        string fleetId FK
        string nickname
        string genderPref
        string experience
        string triggers
        boolean depositPaid
        string acceptedRoles
        string status
        string signedUpAt
    }
    Message {
        string id PK
        string type
        string content
        string sender
        string timestamp
        string fleetId
    }
    Fleet ||--o{ Player : contains
    Fleet ||--o{ Message : references
```

### 4.2 数据定义

```typescript
interface Fleet {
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

interface Player {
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

interface ChatMessage {
  id: string
  type: 'command' | 'bot' | 'system'
  content: string
  sender: 'admin' | 'player' | 'assistant'
  timestamp: string
  fleetId?: string
  cardData?: FleetCardData
}

interface FleetCardData {
  fleet: Fleet
  players: Player[]
  gaps: GapInfo[]
}

interface GapInfo {
  type: 'total' | 'role' | 'gender'
  description: string
  count: number
}
```

## 5. 指令解析规则

指令以 `#` 开头，空格分隔参数，支持以下指令：

| 指令 | 参数 | 处理逻辑 |
|------|------|----------|
| #开车 | 城市 本名 日期 人数 价格 店铺 报名问题 | 创建车队，生成招募卡片 |
| #报名 | 车队ID 昵称 性别倾向 经验 雷点 定金 可接受角色 | 添加玩家到车队，分析缺口 |
| #候补 | 车队ID 玩家昵称 | 将玩家移入候补列表 |
| #踢人 | 车队ID 玩家昵称 | 将玩家移除车队 |
| #锁车 | 车队ID | 锁定车队，输出成车汇总 |
| #改时间 | 车队ID 新日期 | 修改车队日期 |
| #退出 | 车队ID | 当前用户退出车队 |
| #查看 | 车队ID | 显示车队详情和当前名单 |

## 6. 缺口分析算法

缺口分析在每次报名、踢人、候补操作后自动触发：
1. **人数缺口**：totalSlots - confirmedPlayers.length
2. **角色缺口**：根据剧本角色需求（情感位/推理位/恐怖位等）与已报名玩家的可接受角色对比
3. **性别缺口**：根据剧本角色性别分配与已报名玩家性别倾向对比，提示反串需求
4. **候补激活**：当有人退出时，自动提示候补第一位玩家可上车
