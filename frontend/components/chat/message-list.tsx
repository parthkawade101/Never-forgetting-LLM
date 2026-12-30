'use client'

import * as React from 'react'
import { ArrowDown } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { Conversation } from '@/lib/chat/types'
import { ChatMessage, TypingIndicator } from './chat-message'
import { useChat } from './chat-provider'

export function MessageList({ conversation }: { conversation: Conversation }) {
  const { generation } = useChat()
  const scrollRef = React.useRef<HTMLDivElement>(null)
  const stickRef = React.useRef(true)
  const [showJump, setShowJump] = React.useState(false)
  const thinking = generation?.conversationId === conversation.id && generation.phase === 'thinking'
  const last = conversation.messages[conversation.messages.length - 1]

  const scrollToBottom = React.useCallback((behavior: ScrollBehavior = 'auto') => {
    const el = scrollRef.current
    if (el) el.scrollTo({ top: el.scrollHeight, behavior })
  }, [])

  React.useLayoutEffect(() => {
    stickRef.current = true
    scrollToBottom()
  }, [conversation.id, scrollToBottom])

  React.useEffect(() => {
    if (last?.role === 'user') stickRef.current = true
    if (stickRef.current) scrollToBottom()
  }, [last?.content, last?.id, last?.role, thinking, scrollToBottom])

  return (
    <div className="relative min-h-0 flex-1">
      <div
        ref={scrollRef}
        onScroll={(e) => {
          const el = e.currentTarget
          const nearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 80
          stickRef.current = nearBottom
          setShowJump(!nearBottom)
        }}
        className="h-full overflow-y-auto"
      >
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-4 pt-6 pb-10">
          {conversation.messages.map((m, i) => (
            <ChatMessage key={m.id} message={m} isLast={i === conversation.messages.length - 1} />
          ))}
          {thinking && <TypingIndicator />}
        </div>
      </div>
      {showJump && (
        <Button
          variant="outline"
          size="icon"
          aria-label="Scroll to latest message"
          onClick={() => scrollToBottom('smooth')}
          className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-background shadow-md"
        >
          <ArrowDown className="size-4" />
        </Button>
      )}
    </div>
  )
}
