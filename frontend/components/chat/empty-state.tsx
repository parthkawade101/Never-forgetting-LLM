'use client'

import { Code2, Lightbulb, PenLine, Route } from 'lucide-react'
import { greeting } from '@/lib/chat/utils'
import { useChat } from './chat-provider'
import { LumenMark } from './lumen-mark'

const SUGGESTIONS = [
  { icon: Code2, title: 'Write a React hook', prompt: 'Write a React hook that tracks whether the user is online' },
  { icon: PenLine, title: 'Draft a follow-up email', prompt: 'Draft a short follow-up email after a product demo' },
  { icon: Route, title: 'Plan a learning path', prompt: 'Plan a 3-week roadmap to learn TypeScript generics' },
  { icon: Lightbulb, title: 'Compare two options', prompt: 'Compare server components vs client components' },
]

export function EmptyState() {
  const { send } = useChat()
  return (
    <div className="flex min-h-0 flex-1 flex-col items-center justify-center overflow-y-auto px-4 py-10">
      <div className="flex w-full max-w-2xl flex-col items-center gap-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
        <div className="flex flex-col items-center gap-4 text-center">
          <LumenMark className="size-11" />
          <h1 className="text-2xl font-semibold tracking-tight text-balance md:text-3xl" suppressHydrationWarning>
            {greeting()}. What&apos;s on your mind?
          </h1>
        </div>
        <ul className="grid w-full grid-cols-1 gap-2 sm:grid-cols-2">
          {SUGGESTIONS.map(({ icon: Icon, title, prompt }) => (
            <li key={title}>
              <button
                type="button"
                onClick={() => send(prompt)}
                className="flex h-full w-full flex-col items-start gap-1.5 rounded-2xl border bg-card p-4 text-left transition-colors hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              >
                <span className="flex items-center gap-2 text-sm font-medium">
                  <Icon className="size-4 text-muted-foreground" />
                  {title}
                </span>
                <span className="text-sm leading-relaxed text-muted-foreground text-pretty">{prompt}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
