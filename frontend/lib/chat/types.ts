export type Role = 'user' | 'assistant'

export type Feedback = 'like' | 'dislike' | null

export interface Attachment {
  id: string
  name: string
  size: number
  type: string
  /** Data URL for small images so previews survive a refresh. */
  dataUrl?: string
}

export type StepKind = 'think' | 'search' | 'read' | 'code' | 'write' | 'plan'

export interface TraceStep {
  id: string
  kind: StepKind
  /** Past-tense title shown once the step is done. */
  title: string
  /** Present-tense title shown while the step runs. */
  activeTitle: string
  description?: string
  detail?: string
  /** Render the detail as monospace output. */
  output?: boolean
  status?: 'running' | 'pending' | 'error'
}

export interface Message {
  id: string
  role: Role
  content: string
  createdAt: number
  attachments?: Attachment[]
  feedback?: Feedback
  error?: boolean
  edited?: boolean
  steps?: TraceStep[]
  thoughtMs?: number
}

export interface Conversation {
  id: string
  title: string
  createdAt: number
  updatedAt: number
  archived: boolean
  model: string
  messages: Message[]
}

export interface Model {
  id: string
  name: string
  description: string
}

export const MODELS: Model[] = [
  { id: 'lumen-2-pro', name: 'Lumen 2 Pro', description: 'Deep reasoning for complex work' },
  { id: 'lumen-2', name: 'Lumen 2', description: 'Balanced speed and quality' },
  { id: 'lumen-2-mini', name: 'Lumen 2 Mini', description: 'Fastest for everyday tasks' },
]

export const DEFAULT_MODEL = 'lumen-2'
