'use client'

import * as React from 'react'
import { ArrowUp, FileText, Paperclip, Square, X } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'
import type { Attachment } from '@/lib/chat/types'
import { formatBytes } from '@/lib/chat/utils'
import { useChat } from './chat-provider'

const MAX_FILES = 4
const MAX_FILE_SIZE = 10 * 1024 * 1024
const MAX_PREVIEW_SIZE = 1.5 * 1024 * 1024

function readAsDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })
}

export function ChatComposer({ autoFocus }: { autoFocus?: boolean }) {
  const { send, stop, generation, activeId } = useChat()
  const [value, setValue] = React.useState('')
  const [attachments, setAttachments] = React.useState<Attachment[]>([])
  const textareaRef = React.useRef<HTMLTextAreaElement>(null)
  const fileRef = React.useRef<HTMLInputElement>(null)
  const busy = !!generation
  const canSend = (value.trim().length > 0 || attachments.length > 0) && !busy

  React.useEffect(() => {
    textareaRef.current?.focus()
  }, [activeId])

  function submit() {
    if (!canSend) return
    send(value, attachments.length ? attachments : undefined)
    setValue('')
    setAttachments([])
  }

  async function onFiles(files: FileList | null) {
    if (!files?.length) return
    const room = MAX_FILES - attachments.length
    if (room <= 0) {
      toast.error(`You can attach up to ${MAX_FILES} files`)
      return
    }
    const picked = Array.from(files).slice(0, room)
    if (files.length > room) toast.error(`Only ${room} more file${room === 1 ? '' : 's'} can be attached`)

    const next: Attachment[] = []
    for (const file of picked) {
      if (file.size > MAX_FILE_SIZE) {
        toast.error(`${file.name} is too large`, { description: 'Files must be under 10 MB.' })
        continue
      }
      let dataUrl: string | undefined
      if (file.type.startsWith('image/') && file.size <= MAX_PREVIEW_SIZE) {
        try {
          dataUrl = await readAsDataUrl(file)
        } catch {
          dataUrl = undefined
        }
      }
      next.push({ id: crypto.randomUUID(), name: file.name, size: file.size, type: file.type, dataUrl })
    }
    setAttachments((prev) => [...prev, ...next])
    if (fileRef.current) fileRef.current.value = ''
    textareaRef.current?.focus()
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-4 pb-3 md:pb-4">
      <form
        onSubmit={(e) => {
          e.preventDefault()
          submit()
        }}
        className={cn(
          'flex flex-col gap-2 rounded-3xl border bg-card p-2 shadow-sm transition-shadow',
          'focus-within:border-ring/60 focus-within:shadow-md',
        )}
      >
        {attachments.length > 0 && (
          <ul className="flex flex-wrap gap-2 px-1 pt-1" aria-label="Attachments">
            {attachments.map((a) => (
              <li key={a.id} className="group/att relative">
                {a.dataUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={a.dataUrl} alt={a.name} className="size-16 rounded-xl border object-cover" />
                ) : (
                  <div className="flex h-16 items-center gap-2.5 rounded-xl border bg-muted/50 px-3">
                    <FileText className="size-5 shrink-0 text-muted-foreground" />
                    <div className="flex min-w-0 flex-col">
                      <span className="max-w-36 truncate text-sm font-medium">{a.name}</span>
                      <span className="text-xs text-muted-foreground">{formatBytes(a.size)}</span>
                    </div>
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => setAttachments((prev) => prev.filter((p) => p.id !== a.id))}
                  aria-label={`Remove ${a.name}`}
                  className="absolute -top-1.5 -right-1.5 flex size-5 items-center justify-center rounded-full border bg-background text-foreground shadow-sm transition-colors hover:bg-muted"
                >
                  <X className="size-3" />
                </button>
              </li>
            ))}
          </ul>
        )}

        <label htmlFor="composer" className="sr-only">
          Message Lumen
        </label>
        <textarea
          id="composer"
          ref={textareaRef}
          autoFocus={autoFocus}
          rows={1}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              if (e.nativeEvent.isComposing || e.keyCode === 229) return
              e.preventDefault()
              submit()
            }
          }}
          onPaste={(e) => {
            if (e.clipboardData.files.length) {
              e.preventDefault()
              onFiles(e.clipboardData.files)
            }
          }}
          placeholder="Ask anything…"
          className="field-sizing-content max-h-52 min-h-11 w-full resize-none bg-transparent px-3 py-2.5 text-[15px] leading-relaxed text-foreground outline-none placeholder:text-muted-foreground"
        />

        <div className="flex items-center justify-between gap-2">
          <input
            ref={fileRef}
            type="file"
            multiple
            className="sr-only"
            tabIndex={-1}
            aria-hidden="true"
            onChange={(e) => onFiles(e.target.files)}
          />
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="rounded-full text-muted-foreground"
                  aria-label="Attach files"
                  onClick={() => fileRef.current?.click()}
                />
              }
            >
              <Paperclip className="size-[18px]" />
            </TooltipTrigger>
            <TooltipContent>Attach files</TooltipContent>
          </Tooltip>

          {busy ? (
            <Button type="button" size="icon" onClick={stop} aria-label="Stop generating" className="rounded-full">
              <Square className="size-3.5 fill-current" />
            </Button>
          ) : (
            <Button type="submit" size="icon" disabled={!canSend} aria-label="Send message" className="rounded-full">
              <ArrowUp className="size-[18px]" />
            </Button>
          )}
        </div>
      </form>
      <p className="mt-2 text-center text-xs text-muted-foreground">
        Lumen can make mistakes. Check important info.
      </p>
    </div>
  )
}
