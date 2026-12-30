'use client'

import { MoreHorizontal, SquarePen } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { SidebarTrigger, useSidebar } from '@/components/ui/sidebar'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { useChat } from './chat-provider'
import { ConversationMenuItems } from './conversation-menu-items'
import { ModelSelector } from './model-selector'

export function ChatHeader() {
  const { activeConversation, newChat } = useChat()
  const { state, isMobile } = useSidebar()
  const showNewChat = isMobile || state === 'collapsed'

  return (
    <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center gap-1 bg-background/80 px-2 backdrop-blur md:px-3">
      <SidebarTrigger className="size-9 text-muted-foreground" />
      {showNewChat && (
        <Tooltip>
          <TooltipTrigger
            render={<Button variant="ghost" size="icon" aria-label="New chat" onClick={newChat} className="text-muted-foreground" />}
          >
            <SquarePen className="size-[18px]" />
          </TooltipTrigger>
          <TooltipContent>New chat</TooltipContent>
        </Tooltip>
      )}
      <ModelSelector />
      <div className="ml-auto flex min-w-0 items-center gap-1">
        {activeConversation && (
          <>
            <span className="hidden max-w-64 truncate text-sm text-muted-foreground lg:block">{activeConversation.title}</span>
            <DropdownMenu>
              <DropdownMenuTrigger
                render={<Button variant="ghost" size="icon" aria-label="Conversation options" className="text-muted-foreground" />}
              >
                <MoreHorizontal className="size-[18px]" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52">
                <ConversationMenuItems conversation={activeConversation} />
              </DropdownMenuContent>
            </DropdownMenu>
          </>
        )}
      </div>
    </header>
  )
}
