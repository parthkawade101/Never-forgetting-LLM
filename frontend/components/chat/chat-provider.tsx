'use client'

import * as React from 'react'
import { toast } from 'sonner'
import { createSampleConversations } from '@/lib/chat/sample-data'
import { buildResponse, buildSteps, shouldSimulateError, titleFromPrompt } from '@/lib/chat/simulate'
import type { TraceStep } from '@/lib/chat/types'
import { DEFAULT_MODEL, type Attachment, type Conversation, type Feedback, type Message } from '@/lib/chat/types'

const STORAGE_KEY = 'lumen-chat:v1'

type State = {
  conversations: Conversation[]
  activeId: string | null
  draftModel: string
}

type Action =
  | { type: 'hydrate'; state: State }
  | { type: 'select'; id: string | null }
  | { type: 'create'; conversation: Conversation }
  | { type: 'rename'; id: string; title: string }
  | { type: 'setArchived'; id: string; archived: boolean }
  | { type: 'delete'; id: string }
  | { type: 'clearAll' }
  | { type: 'setModel'; id: string | null; model: string }
  | { type: 'addMessage'; id: string; message: Message }
  | { type: 'patchMessage'; id: string; messageId: string; patch: Partial<Message> }
  | { type: 'truncateAfter'; id: string; messageId: string }
  | { type: 'removeTrailingAssistant'; id: string }

function updateConversation(state: State, id: string, fn: (c: Conversation) => Conversation): State {
  return { ...state, conversations: state.conversations.map((c) => (c.id === id ? fn(c) : c)) }
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'hydrate':
      return action.state
    case 'select':
      return { ...state, activeId: action.id }
    case 'create':
      return { ...state, conversations: [action.conversation, ...state.conversations], activeId: action.conversation.id }
    case 'rename':
      return updateConversation(state, action.id, (c) => ({ ...c, title: action.title }))
    case 'setArchived':
      return {
        ...updateConversation(state, action.id, (c) => ({ ...c, archived: action.archived })),
        activeId: action.archived && state.activeId === action.id ? null : state.activeId,
      }
    case 'delete':
      return {
        ...state,
        conversations: state.conversations.filter((c) => c.id !== action.id),
        activeId: state.activeId === action.id ? null : state.activeId,
      }
    case 'clearAll':
      return { ...state, conversations: [], activeId: null }
    case 'setModel':
      if (!action.id) return { ...state, draftModel: action.model }
      return updateConversation(state, action.id, (c) => ({ ...c, model: action.model }))
    case 'addMessage':
      return updateConversation(state, action.id, (c) => ({
        ...c,
        messages: [...c.messages, action.message],
        updatedAt: action.message.createdAt,
      }))
    case 'patchMessage':
      return updateConversation(state, action.id, (c) => ({
        ...c,
        messages: c.messages.map((m) => (m.id === action.messageId ? { ...m, ...action.patch } : m)),
      }))
    case 'truncateAfter':
      return updateConversation(state, action.id, (c) => {
        const index = c.messages.findIndex((m) => m.id === action.messageId)
        return index === -1 ? c : { ...c, messages: c.messages.slice(0, index + 1), updatedAt: Date.now() }
      })
    case 'removeTrailingAssistant':
      return updateConversation(state, action.id, (c) => {
        const messages = [...c.messages]
        while (messages.length && messages[messages.length - 1].role === 'assistant') messages.pop()
        return { ...c, messages }
      })
    default:
      return state
  }
}

export type Generation = {
  conversationId: string
  messageId: string | null
  phase: 'thinking' | 'working' | 'streaming'
}

export type DialogRequest = { kind: 'rename' | 'delete'; id: string } | null

type ChatContextValue = {
  hydrated: boolean
  conversations: Conversation[]
  activeConversation: Conversation | null
  activeId: string | null
  currentModel: string
  generation: Generation | null
  dialog: DialogRequest
  setDialog: (dialog: DialogRequest) => void
  newChat: () => void
  select: (id: string) => void
  rename: (id: string, title: string) => void
  setArchived: (id: string, archived: boolean) => void
  remove: (id: string) => void
  clearAll: () => void
  setModel: (model: string) => void
  send: (content: string, attachments?: Attachment[]) => void
  stop: () => void
  regenerate: () => void
  editMessage: (messageId: string, content: string) => void
  setFeedback: (messageId: string, feedback: Feedback) => void
}

const ChatContext = React.createContext<ChatContextValue | null>(null)

export function useChat() {
  const ctx = React.useContext(ChatContext)
  if (!ctx) throw new Error('useChat must be used within ChatProvider')
  return ctx
}

const uid = () => (typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : Math.random().toString(36).slice(2))

export function ChatProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = React.useReducer(reducer, {
    conversations: [],
    activeId: null,
    draftModel: DEFAULT_MODEL,
  })
  const [hydrated, setHydrated] = React.useState(false)
  const [generation, setGeneration] = React.useState<Generation | null>(null)
  const [dialog, setDialog] = React.useState<DialogRequest>(null)
  const timers = React.useRef<{ timeout?: ReturnType<typeof setTimeout>; interval?: ReturnType<typeof setInterval> }>({})
  const variants = React.useRef<Record<string, number>>({})
  const stateRef = React.useRef(state)
  stateRef.current = state

  React.useEffect(() => {
    let next: State | null = null
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY)
      if (raw) next = JSON.parse(raw) as State
    } catch {
      next = null
    }
    if (!next || !Array.isArray(next.conversations)) {
      const conversations = createSampleConversations()
      next = { conversations, activeId: conversations[0]?.id ?? null, draftModel: DEFAULT_MODEL }
    }
    dispatch({ type: 'hydrate', state: next })
    setHydrated(true)
  }, [])

  const isStreaming = generation?.phase === 'streaming' || generation?.phase === 'working'
  React.useEffect(() => {
    if (!hydrated || isStreaming) return
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      toast.error('Could not save conversations', { description: 'Your browser storage may be full.' })
    }
  }, [state, hydrated, isStreaming])

  const clearTimers = React.useCallback(() => {
    clearTimeout(timers.current.timeout)
    clearInterval(timers.current.interval)
    timers.current = {}
  }, [])

  React.useEffect(() => clearTimers, [clearTimers])

  const startGeneration = React.useCallback(
    (conversationId: string, prompt: string) => {
      clearTimers()
      setGeneration({ conversationId, messageId: null, phase: 'thinking' })
      const variant = variants.current[conversationId] ?? 0

      timers.current.timeout = setTimeout(
        () => {
          const messageId = uid()
          if (shouldSimulateError(prompt)) {
            dispatch({
              type: 'addMessage',
              id: conversationId,
              message: { id: messageId, role: 'assistant', content: '', createdAt: Date.now(), error: true, feedback: null },
            })
            setGeneration(null)
            return
          }

          const full = buildResponse(prompt, variant)
          const tokens = full.match(/\S+\s*|\s+/g) ?? [full]
          let steps = buildSteps(prompt)
          const startedAt = Date.now()
          dispatch({
            type: 'addMessage',
            id: conversationId,
            message: { id: messageId, role: 'assistant', content: '', createdAt: startedAt, feedback: null, steps },
          })
          setGeneration({ conversationId, messageId, phase: 'working' })

          const setSteps = (index: number, status: TraceStep['status']) => {
            steps = steps.map((step, i) => (i === index ? { ...step, status } : step))
            dispatch({ type: 'patchMessage', id: conversationId, messageId, patch: { steps } })
          }

          const streamContent = () => {
            setGeneration({ conversationId, messageId, phase: 'streaming' })
            let i = 0
            timers.current.interval = setInterval(() => {
              i = Math.min(tokens.length, i + 2 + Math.floor(Math.random() * 3))
              dispatch({ type: 'patchMessage', id: conversationId, messageId, patch: { content: tokens.slice(0, i).join('') } })
              if (i >= tokens.length) {
                clearInterval(timers.current.interval)
                setGeneration(null)
              }
            }, 35)
          }

          const runStep = (index: number) => {
            if (index >= steps.length) {
              dispatch({ type: 'patchMessage', id: conversationId, messageId, patch: { thoughtMs: Date.now() - startedAt } })
              streamContent()
              return
            }
            setSteps(index, 'running')
            timers.current.timeout = setTimeout(
              () => {
                setSteps(index, undefined)
                runStep(index + 1)
              },
              700 + Math.random() * 700,
            )
          }

          runStep(0)
        },
        650 + Math.random() * 650,
      )
    },
    [clearTimers],
  )

  const stop = React.useCallback(() => {
    clearTimers()
    setGeneration(null)
    toast('Response stopped')
  }, [clearTimers])

  const cancelIfGenerating = React.useCallback(
    (conversationId?: string) => {
      if (!generation) return
      if (conversationId && generation.conversationId !== conversationId) return
      clearTimers()
      setGeneration(null)
    },
    [generation, clearTimers],
  )

  const newChat = React.useCallback(() => {
    cancelIfGenerating()
    dispatch({ type: 'select', id: null })
  }, [cancelIfGenerating])

  const select = React.useCallback(
    (id: string) => {
      if (id !== stateRef.current.activeId) cancelIfGenerating()
      dispatch({ type: 'select', id })
    },
    [cancelIfGenerating],
  )

  const send = React.useCallback(
    (content: string, attachments?: Attachment[]) => {
      const text = content.trim()
      if (!text && !attachments?.length) return
      const now = Date.now()
      const message: Message = { id: uid(), role: 'user', content: text, createdAt: now, attachments }
      let conversationId = stateRef.current.activeId
      if (!conversationId) {
        conversationId = uid()
        dispatch({
          type: 'create',
          conversation: {
            id: conversationId,
            title: titleFromPrompt(text || attachments?.[0]?.name || ''),
            createdAt: now,
            updatedAt: now,
            archived: false,
            model: stateRef.current.draftModel,
            messages: [message],
          },
        })
      } else {
        dispatch({ type: 'addMessage', id: conversationId, message })
      }
      startGeneration(conversationId, text || 'the attached file')
    },
    [startGeneration],
  )

  const activeConversation = React.useMemo(
    () => state.conversations.find((c) => c.id === state.activeId) ?? null,
    [state.conversations, state.activeId],
  )

  const regenerate = React.useCallback(() => {
    const convo = stateRef.current.conversations.find((c) => c.id === stateRef.current.activeId)
    if (!convo) return
    const lastUser = [...convo.messages].reverse().find((m) => m.role === 'user')
    if (!lastUser) return
    variants.current[convo.id] = (variants.current[convo.id] ?? 0) + 1
    dispatch({ type: 'removeTrailingAssistant', id: convo.id })
    startGeneration(convo.id, lastUser.content || 'the attached file')
  }, [startGeneration])

  const editMessage = React.useCallback(
    (messageId: string, content: string) => {
      const id = stateRef.current.activeId
      if (!id || !content.trim()) return
      cancelIfGenerating()
      dispatch({ type: 'patchMessage', id, messageId, patch: { content: content.trim(), edited: true } })
      dispatch({ type: 'truncateAfter', id, messageId })
      startGeneration(id, content.trim())
    },
    [cancelIfGenerating, startGeneration],
  )

  const setFeedback = React.useCallback((messageId: string, feedback: Feedback) => {
    const id = stateRef.current.activeId
    if (!id) return
    dispatch({ type: 'patchMessage', id, messageId, patch: { feedback } })
  }, [])

  const value: ChatContextValue = {
    hydrated,
    conversations: state.conversations,
    activeConversation,
    activeId: state.activeId,
    currentModel: activeConversation?.model ?? state.draftModel,
    generation,
    dialog,
    setDialog,
    newChat,
    select,
    rename: (id, title) => dispatch({ type: 'rename', id, title }),
    setArchived: (id, archived) => {
      if (archived) cancelIfGenerating(id)
      dispatch({ type: 'setArchived', id, archived })
    },
    remove: (id) => {
      cancelIfGenerating(id)
      dispatch({ type: 'delete', id })
    },
    clearAll: () => {
      cancelIfGenerating()
      dispatch({ type: 'clearAll' })
    },
    setModel: (model) => dispatch({ type: 'setModel', id: state.activeId, model }),
    send,
    stop,
    regenerate,
    editMessage,
    setFeedback,
  }

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>
}
