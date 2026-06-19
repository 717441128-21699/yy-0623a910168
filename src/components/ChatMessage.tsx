import { useEffect, useRef } from 'react'
import type { ChatMessage as ChatMessageType } from '@/types'
import RecruitCard from './RecruitCard'
import CompletionCard from './CompletionCard'

interface Props {
  message: ChatMessageType
}

export default function ChatMessage({ message }: Props) {
  const isUser = message.sender !== 'assistant'
  const isCommand = message.type === 'command'

  if (message.cardData && !message.content) {
    return (
      <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4`}>
        <div className={`max-w-[85%] ${isUser ? 'order-2' : 'order-1'}`}>
          {message.isCompletionCard && message.cardData ? (
            <CompletionCard data={message.cardData} />
          ) : (
            <RecruitCard data={message.cardData} />
          )}
          <div className={`text-[10px] mt-1 ${isUser ? 'text-right' : 'text-left'} text-zinc-500`}>
            {message.timestamp}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-3`}>
      <div className={`max-w-[80%] ${isUser ? 'order-2' : 'order-1'}`}>
        {!isUser && (
          <div className="flex items-center gap-2 mb-1">
            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center text-[10px] text-white font-bold">
              助
            </div>
            <span className="text-xs text-purple-300 font-medium">车队助手</span>
          </div>
        )}
        <div
          className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
            isUser
              ? isCommand
                ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-tr-sm'
                : 'bg-zinc-700 text-zinc-100 rounded-tr-sm'
              : 'bg-zinc-800/80 text-zinc-200 border border-purple-500/20 rounded-tl-sm'
          }`}
        >
          {message.content}
        </div>
        <div className={`text-[10px] mt-1 ${isUser ? 'text-right' : 'text-left'} text-zinc-500`}>
          {message.timestamp}
        </div>
      </div>
    </div>
  )
}
