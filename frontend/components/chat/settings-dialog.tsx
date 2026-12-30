'use client'

import * as React from 'react'
import { useTheme } from 'next-themes'
import { ArchiveRestore, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { cn } from '@/lib/utils'
import { useChat } from './chat-provider'

function Row({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b py-4 last:border-b-0">
      <div className="flex flex-col gap-0.5">
        <span className="text-sm font-medium">{title}</span>
        {description && <span className="text-sm leading-relaxed text-muted-foreground">{description}</span>}
      </div>
      {children}
    </div>
  )
}

export function SettingsDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const { theme, setTheme } = useTheme()
  const { conversations, setArchived, clearAll } = useChat()
  const [confirmClear, setConfirmClear] = React.useState(false)
  const archived = conversations.filter((c) => c.archived)

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        onOpenChange(o)
        if (!o) setConfirmClear(false)
      }}
    >
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Settings</DialogTitle>
          <DialogDescription>Manage appearance and your conversation data.</DialogDescription>
        </DialogHeader>
        <Tabs defaultValue="general" className="gap-2">
          <TabsList>
            <TabsTrigger value="general">General</TabsTrigger>
            <TabsTrigger value="data">Data controls</TabsTrigger>
          </TabsList>

          <TabsContent value="general">
            <Row title="Theme" description="Choose how Lumen looks on this device.">
              <div role="radiogroup" aria-label="Theme" className="flex rounded-lg border p-0.5">
                {(['light', 'dark', 'system'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    role="radio"
                    aria-checked={theme === t}
                    onClick={() => setTheme(t)}
                    className={cn(
                      'rounded-md px-3 py-1 text-sm capitalize transition-colors',
                      theme === t ? 'bg-muted font-medium text-foreground' : 'text-muted-foreground hover:text-foreground',
                    )}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </Row>
            <Row title="Send with Enter" description="Press Shift + Enter to add a new line.">
              <span className="text-sm text-muted-foreground">Always on</span>
            </Row>
          </TabsContent>

          <TabsContent value="data">
            <div className="flex flex-col gap-2 border-b py-4">
              <span className="text-sm font-medium">Archived chats</span>
              {archived.length === 0 ? (
                <p className="text-sm text-muted-foreground">No archived conversations.</p>
              ) : (
                <ul className="flex max-h-48 flex-col gap-1 overflow-y-auto">
                  {archived.map((c) => (
                    <li key={c.id} className="flex items-center justify-between gap-3 rounded-lg px-2 py-1.5 hover:bg-muted/60">
                      <span className="truncate text-sm">{c.title}</span>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="gap-1.5"
                        onClick={() => {
                          setArchived(c.id, false)
                          toast.success('Conversation restored')
                        }}
                      >
                        <ArchiveRestore className="size-3.5" />
                        Restore
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <Row title="Delete all chats" description="Permanently remove every conversation on this device.">
              {confirmClear ? (
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => setConfirmClear(false)}>
                    Cancel
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => {
                      clearAll()
                      setConfirmClear(false)
                      toast.success('All conversations deleted')
                    }}
                  >
                    Confirm
                  </Button>
                </div>
              ) : (
                <Button variant="outline" size="sm" className="gap-1.5" disabled={!conversations.length} onClick={() => setConfirmClear(true)}>
                  <Trash2 className="size-3.5" />
                  Delete all
                </Button>
              )}
            </Row>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  )
}
