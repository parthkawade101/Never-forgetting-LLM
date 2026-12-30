'use client'

import { Archive, Download, Link2, Pencil, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { DropdownMenuItem, DropdownMenuSeparator } from '@/components/ui/dropdown-menu'
import type { Conversation } from '@/lib/chat/types'
import { copyText } from '@/lib/chat/utils'
import { useChat } from './chat-provider'

function exportMarkdown(c: Conversation) {
  const body = c.messages
    .map((m) => `**${m.role === 'user' ? 'You' : 'Lumen'}**\n\n${m.content || '_(no content)_'}`)
    .join('\n\n---\n\n')
  const blob = new Blob([`# ${c.title}\n\n${body}\n`], { type: 'text/markdown' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${c.title.replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, '-').toLowerCase() || 'conversation'}.md`
  a.click()
  URL.revokeObjectURL(url)
  toast.success('Conversation exported')
}

export function ConversationMenuItems({ conversation }: { conversation: Conversation }) {
  const { setDialog, setArchived } = useChat()
  return (
    <>
      <DropdownMenuItem onClick={() => setDialog({ kind: 'rename', id: conversation.id })}>
        <Pencil />
        Rename
      </DropdownMenuItem>
      <DropdownMenuItem
        onClick={() => copyText(`${window.location.origin}/share/${conversation.id}`, 'Share link copied')}
      >
        <Link2 />
        Copy link
      </DropdownMenuItem>
      <DropdownMenuItem onClick={() => exportMarkdown(conversation)}>
        <Download />
        Export as Markdown
      </DropdownMenuItem>
      <DropdownMenuItem
        onClick={() => {
          setArchived(conversation.id, true)
          toast('Conversation archived', {
            action: { label: 'Undo', onClick: () => setArchived(conversation.id, false) },
          })
        }}
      >
        <Archive />
        Archive
      </DropdownMenuItem>
      <DropdownMenuSeparator />
      <DropdownMenuItem variant="destructive" onClick={() => setDialog({ kind: 'delete', id: conversation.id })}>
        <Trash2 />
        Delete
      </DropdownMenuItem>
    </>
  )
}
