'use client'

import * as React from 'react'
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar'
import { Skeleton } from '@/components/ui/skeleton'
import { TooltipProvider } from '@/components/ui/tooltip'
import { AppSidebar } from './app-sidebar'
import { ChatComposer } from './chat-composer'
import { ChatHeader } from './chat-header'
import { ChatProvider, useChat } from './chat-provider'
import { CommandPalette } from './command-palette'
import { ConversationDialogs } from './conversation-dialogs'
import { EmptyState } from './empty-state'
import { MessageList } from './message-list'
import { SettingsDialog } from './settings-dialog'

function LoadingThread() {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-4 pt-6" aria-busy="true" aria-label="Loading conversation">
      <Skeleton className="ml-auto h-10 w-2/3 rounded-3xl" />
      <div className="flex gap-4">
        <Skeleton className="size-7 shrink-0 rounded-full" />
        <div className="flex flex-1 flex-col gap-2.5">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-11/12" />
          <Skeleton className="h-4 w-3/5" />
        </div>
      </div>
    </div>
  )
}

function ChatMain() {
  const { activeConversation, hydrated, newChat } = useChat()
  const [settingsOpen, setSettingsOpen] = React.useState(false)
  const [paletteOpen, setPaletteOpen] = React.useState(false)

  React.useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const mod = e.metaKey || e.ctrlKey
      if (mod && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setPaletteOpen((o) => !o)
      } else if (mod && e.shiftKey && e.key.toLowerCase() === 'o') {
        e.preventDefault()
        newChat()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [newChat])

  return (
    <>
      <AppSidebar onOpenSettings={() => setSettingsOpen(true)} onOpenSearch={() => setPaletteOpen(true)} />
      <SidebarInset className="h-dvh min-w-0 overflow-hidden">
        <ChatHeader />
        <main className="flex min-h-0 flex-1 flex-col">
          {!hydrated ? (
            <LoadingThread />
          ) : activeConversation && activeConversation.messages.length > 0 ? (
            <MessageList conversation={activeConversation} />
          ) : (
            <EmptyState />
          )}
          <ChatComposer autoFocus />
        </main>
      </SidebarInset>
      <ConversationDialogs />
      <SettingsDialog open={settingsOpen} onOpenChange={setSettingsOpen} />
      <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} onOpenSettings={() => setSettingsOpen(true)} />
    </>
  )
}

export function ChatApp() {
  return (
    <ChatProvider>
      <TooltipProvider delay={400}>
        <SidebarProvider>
          <ChatMain />
        </SidebarProvider>
      </TooltipProvider>
    </ChatProvider>
  )
}
