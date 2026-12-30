'use client'

import * as React from 'react'
import { useTheme } from 'next-themes'
import { ChevronsUpDown, LogOut, MessageSquareDashed, Monitor, Moon, MoreHorizontal, Search, Settings, SquarePen, Sun } from 'lucide-react'
import { toast } from 'sonner'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInput,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/components/ui/sidebar'
import { Skeleton } from '@/components/ui/skeleton'

const SKELETON_WIDTHS = ['78%', '62%', '84%', '55%', '70%', '66%', '80%', '58%']
import { Kbd } from './kbd'
import { groupConversations } from '@/lib/chat/utils'
import { useChat } from './chat-provider'
import { ConversationMenuItems } from './conversation-menu-items'
import { LumenMark } from './lumen-mark'

export function AppSidebar({ onOpenSettings, onOpenSearch }: { onOpenSettings: () => void; onOpenSearch: () => void }) {
  const { conversations, activeId, select, newChat, hydrated, generation } = useChat()
  const { setOpenMobile, isMobile } = useSidebar()
  const { theme, setTheme } = useTheme()
  const [query, setQuery] = React.useState('')

  const groups = React.useMemo(() => {
    const q = query.trim().toLowerCase()
    const visible = conversations.filter(
      (c) =>
        !c.archived &&
        (!q || c.title.toLowerCase().includes(q) || c.messages.some((m) => m.content.toLowerCase().includes(q))),
    )
    return groupConversations(visible)
  }, [conversations, query])

  function closeOnMobile() {
    if (isMobile) setOpenMobile(false)
  }

  return (
    <Sidebar>
      <SidebarHeader className="gap-3 px-3 pt-3">
        <div className="flex items-center gap-2 px-1">
          <LumenMark className="size-7" />
          <span className="text-[15px] font-semibold tracking-tight">Lumen</span>
        </div>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              onClick={() => {
                newChat()
                closeOnMobile()
              }}
              className="font-medium"
            >
              <SquarePen />
              <span>New chat</span>
              <Kbd className="ml-auto">⇧⌘O</Kbd>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton
              onClick={() => {
                closeOnMobile()
                onOpenSearch()
              }}
            >
              <Search />
              <span>Search chats</span>
              <Kbd className="ml-auto">⌘K</Kbd>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
        <label htmlFor="sidebar-filter" className="sr-only">
          Filter conversations
        </label>
        <SidebarInput
          id="sidebar-filter"
          placeholder="Filter conversations…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="h-8"
        />
      </SidebarHeader>

      <SidebarContent className="px-1">
        {!hydrated ? (
          <SidebarGroup>
            <SidebarMenu>
              {SKELETON_WIDTHS.map((w, i) => (
                <SidebarMenuItem key={i} className="flex h-8 items-center px-2">
                  <Skeleton className="h-4" style={{ width: w }} />
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
        ) : groups.length === 0 ? (
          <div className="flex flex-col items-center gap-2 px-6 py-10 text-center">
            <MessageSquareDashed className="size-5 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">
              {query ? `No conversations match “${query}”.` : 'No conversations yet. Start a new chat to begin.'}
            </p>
          </div>
        ) : (
          groups.map((group) => (
            <SidebarGroup key={group.label}>
              <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {group.items.map((c) => (
                    <SidebarMenuItem key={c.id}>
                      <SidebarMenuButton
                        isActive={c.id === activeId}
                        onClick={() => {
                          select(c.id)
                          closeOnMobile()
                        }}
                        className="pr-8"
                      >
                        <span className="truncate">{c.title}</span>
                        {generation?.conversationId === c.id && (
                          <span className="ml-auto size-1.5 shrink-0 animate-pulse rounded-full bg-foreground" aria-label="Generating" />
                        )}
                      </SidebarMenuButton>
                      <DropdownMenu>
                        <DropdownMenuTrigger
                          render={<SidebarMenuAction showOnHover aria-label={`Options for ${c.title}`} />}
                        >
                          <MoreHorizontal />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent side="right" align="start" className="w-52">
                          <ConversationMenuItems conversation={c} />
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          ))
        )}
      </SidebarContent>

      <SidebarFooter className="p-3">
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger render={<SidebarMenuButton size="lg" className="gap-3" />}>
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                  AM
                </span>
                <span className="flex min-w-0 flex-col text-left leading-tight">
                  <span className="truncate text-sm font-medium">Alex Morgan</span>
                  <span className="truncate text-xs text-muted-foreground">Plus plan</span>
                </span>
                <ChevronsUpDown className="ml-auto size-4 text-muted-foreground" />
              </DropdownMenuTrigger>
              <DropdownMenuContent side="top" align="start" className="w-(--anchor-width) min-w-56">
                <DropdownMenuGroup>
                  <DropdownMenuLabel>alex@lumen.chat</DropdownMenuLabel>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={onOpenSettings}>
                  <Settings />
                  Settings
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                  <DropdownMenuLabel>Theme</DropdownMenuLabel>
                  <DropdownMenuRadioGroup value={theme ?? 'system'} onValueChange={(v) => setTheme(String(v))}>
                    <DropdownMenuRadioItem value="light">
                      <Sun />
                      Light
                    </DropdownMenuRadioItem>
                    <DropdownMenuRadioItem value="dark">
                      <Moon />
                      Dark
                    </DropdownMenuRadioItem>
                    <DropdownMenuRadioItem value="system">
                      <Monitor />
                      System
                    </DropdownMenuRadioItem>
                  </DropdownMenuRadioGroup>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => toast('Signed out', { description: 'This is a demo — no account was changed.' })}>
                  <LogOut />
                  Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  )
}
