'use client'

import * as React from 'react'
import { AlertCircle, Check, Copy, FileText, Pencil, RefreshCw, ThumbsDown, ThumbsUp } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'
import type { Message } from '@/lib/chat/types'
import { copyText, formatBytes, formatFullDate, formatTime } from '@/lib/chat/utils'
import { Markdown } from './markdown'
import { useChat } from './chat-provider'
import { LumenMark } from './lumen-mark'
import { MessageTrace } from './message-trace'

function ActionButton({
  label,
  onClick,
  active,
  disabled,
  children,
}: {
  label: string
  onClick: () => void
  active?: boolean
  disabled?: boolean
  children: React.ReactNode
}) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={label}
            aria-pressed={active}
            disabled={disabled}
            onClick={onClick}
            className={cn('size-7 text-muted-foreground hover:text-foreground', active && 'text-foreground')}
          />
        }
      >
        {children}
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  )
}

function CopyAction({ text }: { text: string }) {
  const [copied, setCopied] = React.useState(false)
  return (
    <ActionButton
      label={copied ? 'Copied' : 'Copy'}
      onClick={async () => {
        if (await copyText(text, 'Message copied')) {
          setCopied(true)
          setTimeout(() => setCopied(false), 1600)
        }
      }}
    >
      {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
    </ActionButton>
  )
}

function Attachments({ message }: { message: Message }) {
  if (!message.attachments?.length) return null
  return (
    <div className="flex flex-wrap justify-end gap-2">
      {message.attachments.map((a) =>
        a.dataUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={a.id} src={a.dataUrl} alt={a.name} className="size-28 rounded-xl border object-cover" />
        ) : (
          <div key={a.id} className="flex items-center gap-2.5 rounded-xl border bg-background px-3 py-2">
            <div className="flex size-8 items-center justify-center rounded-lg bg-muted">
              <FileText className="size-4 text-muted-foreground" />
            </div>
            <div className="flex min-w-0 flex-col">
              <span className="max-w-44 truncate text-sm font-medium">{a.name}</span>
              <span className="text-xs text-muted-foreground">{formatBytes(a.size)}</span>
            </div>
          </div>
        ),
      )}
    </div>
  )
}

function UserMessage({ message }: { message: Message }) {
  const { editMessage, generation } = useChat()
  const [editing, setEditing] = React.useState(false)
  const [draft, setDraft] = React.useState(message.content)

  if (editing) {
    return (
      <div className="flex w-full flex-col gap-2 rounded-2xl bg-muted p-3">
        <label htmlFor={`edit-${message.id}`} className="sr-only">
          Edit message
        </label>
        <Textarea
          id={`edit-${message.id}`}
          autoFocus
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') setEditing(false)
            if (e.key === 'Enter' && !e.shiftKey) {
              if (e.nativeEvent.isComposing || e.keyCode === 229) return
              e.preventDefault()
              if (draft.trim()) {
                editMessage(message.id, draft)
                setEditing(false)
              }
            }
          }}
          className="max-h-60 min-h-20 resize-none border-0 bg-transparent p-1 text-[15px] shadow-none focus-visible:ring-0 dark:bg-transparent"
        />
        <div className="flex justify-end gap-2">
          <Button variant="ghost" size="sm" onClick={() => setEditing(false)}>
            Cancel
          </Button>
          <Button
            size="sm"
            disabled={!draft.trim()}
            onClick={() => {
              editMessage(message.id, draft)
              setEditing(false)
            }}
          >
            Send
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="group/msg flex flex-col items-end gap-1.5">
      <Attachments message={message} />
      {message.content && (
        <div className="max-w-[85%] rounded-3xl bg-muted px-4 py-2.5 text-[15px] leading-relaxed whitespace-pre-wrap text-foreground">
          {message.content}
        </div>
      )}
      <div className="flex items-center gap-0.5 opacity-100 transition-opacity md:opacity-0 md:group-hover/msg:opacity-100 md:focus-within:opacity-100">
        <time dateTime={new Date(message.createdAt).toISOString()} title={formatFullDate(message.createdAt)} className="px-1.5 text-xs text-muted-foreground">
          {formatTime(message.createdAt)}
          {message.edited ? ' · edited' : ''}
        </time>
        <CopyAction text={message.content} />
        <ActionButton
          label="Edit message"
          disabled={!!generation}
          onClick={() => {
            setDraft(message.content)
            setEditing(true)
          }}
        >
          <Pencil className="size-4" />
        </ActionButton>
      </div>
    </div>
  )
}

function AssistantMessage({ message, isLast }: { message: Message; isLast: boolean }) {
  const { generation, regenerate, setFeedback } = useChat()
  const streaming = generation?.messageId === message.id
  const busy = !!generation

  function rate(value: 'like' | 'dislike') {
    const next = message.feedback === value ? null : value
    setFeedback(message.id, next)
    if (next) toast('Thanks for your feedback')
  }

  return (
    <div className="group/msg flex gap-4">
      <LumenMark className="mt-0.5 size-7 shrink-0" />
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        {message.error ? (
          <div role="alert" className="flex flex-col items-start gap-3 rounded-2xl border border-destructive/30 bg-destructive/5 p-4">
            <div className="flex items-center gap-2 text-sm font-medium text-destructive">
              <AlertCircle className="size-4" />
              Something went wrong while generating a response.
            </div>
            <p className="text-sm leading-relaxed text-muted-foreground">
              The request couldn&apos;t be completed. Check your connection and try again.
            </p>
            {isLast && (
              <Button variant="outline" size="sm" onClick={regenerate} disabled={busy} className="gap-1.5">
                <RefreshCw className="size-3.5" />
                Retry
              </Button>
            )}
          </div>
        ) : (
          <>
            {message.steps?.length ? (
              <MessageTrace steps={message.steps} live={streaming} thoughtMs={message.thoughtMs} />
            ) : null}
            {(message.content || !message.steps?.length) && (
              <div className={cn(streaming && 'streaming-caret')}>
                <Markdown content={message.content} />
              </div>
            )}
          </>
        )}
        {!message.error && !streaming && (
          <div
            className={cn(
              'flex items-center gap-0.5 transition-opacity',
              isLast ? 'opacity-100' : 'opacity-100 md:opacity-0 md:group-hover/msg:opacity-100 md:focus-within:opacity-100',
            )}
          >
            <CopyAction text={message.content} />
            <ActionButton label="Good response" active={message.feedback === 'like'} onClick={() => rate('like')}>
              <ThumbsUp className={cn('size-4', message.feedback === 'like' && 'fill-current')} />
            </ActionButton>
            <ActionButton label="Bad response" active={message.feedback === 'dislike'} onClick={() => rate('dislike')}>
              <ThumbsDown className={cn('size-4', message.feedback === 'dislike' && 'fill-current')} />
            </ActionButton>
            {isLast && (
              <ActionButton label="Regenerate" onClick={regenerate} disabled={busy}>
                <RefreshCw className="size-4" />
              </ActionButton>
            )}
            <time dateTime={new Date(message.createdAt).toISOString()} title={formatFullDate(message.createdAt)} className="px-1.5 text-xs text-muted-foreground">
              {formatTime(message.createdAt)}
            </time>
          </div>
        )}
      </div>
    </div>
  )
}

export function ChatMessage({ message, isLast }: { message: Message; isLast: boolean }) {
  return message.role === 'user' ? <UserMessage message={message} /> : <AssistantMessage message={message} isLast={isLast} />
}

export function TypingIndicator() {
  return (
    <div className="flex gap-4" role="status" aria-live="polite">
      <LumenMark className="size-7 shrink-0" animated />
      <div className="flex h-7 items-center gap-1">
        <span className="sr-only">Assistant is thinking</span>
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="size-1.5 animate-bounce rounded-full bg-muted-foreground/70"
            style={{ animationDelay: `${i * 150}ms`, animationDuration: '1s' }}
          />
        ))}
      </div>
    </div>
  )
}
