'use client'

import { MessageSquare, Settings, SquarePen } from 'lucide-react'
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from '@/components/ui/command'
import { useChat } from './chat-provider'

export function CommandPalette({
  open,
  onOpenChange,
  onOpenSettings,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onOpenSettings: () => void
}) {
  const { conversations, select, newChat } = useChat()
  const recent = [...conversations].filter((c) => !c.archived).sort((a, b) => b.updatedAt - a.updatedAt)

  function run(fn: () => void) {
    onOpenChange(false)
    fn()
  }

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange} title="Search chats" description="Search conversations or run a command">
      <CommandInput placeholder="Search chats…" />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>
        <CommandGroup heading="Actions">
          <CommandItem onSelect={() => run(newChat)}>
            <SquarePen />
            New chat
          </CommandItem>
          <CommandItem onSelect={() => run(onOpenSettings)}>
            <Settings />
            Settings
          </CommandItem>
        </CommandGroup>
        {recent.length > 0 && (
          <>
            <CommandSeparator />
            <CommandGroup heading="Conversations">
              {recent.map((c) => (
                <CommandItem
                  key={c.id}
                  value={`${c.title} ${c.id}`}
                  keywords={c.messages.slice(0, 2).map((m) => m.content.slice(0, 200))}
                  onSelect={() => run(() => select(c.id))}
                >
                  <MessageSquare />
                  <span className="truncate">{c.title}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          </>
        )}
      </CommandList>
    </CommandDialog>
  )
}
