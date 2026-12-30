'use client'

import * as React from 'react'
import { toast } from 'sonner'
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { useChat } from './chat-provider'

function RenameForm({ id, initial, onDone }: { id: string; initial: string; onDone: () => void }) {
  const { rename } = useChat()
  const [title, setTitle] = React.useState(initial)
  const trimmed = title.trim()

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        if (!trimmed) return
        rename(id, trimmed.slice(0, 120))
        toast.success('Conversation renamed')
        onDone()
      }}
      className="flex flex-col gap-4"
    >
      <label htmlFor="rename-input" className="sr-only">
        Conversation title
      </label>
      <Input id="rename-input" autoFocus maxLength={120} value={title} onChange={(e) => setTitle(e.target.value)} onFocus={(e) => e.currentTarget.select()} />
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onDone}>
          Cancel
        </Button>
        <Button type="submit" disabled={!trimmed}>
          Save
        </Button>
      </DialogFooter>
    </form>
  )
}

export function ConversationDialogs() {
  const { dialog, setDialog, conversations, remove } = useChat()
  const target = dialog ? conversations.find((c) => c.id === dialog.id) : undefined
  const close = () => setDialog(null)

  return (
    <>
      <Dialog open={dialog?.kind === 'rename' && !!target} onOpenChange={(o) => !o && close()}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Rename conversation</DialogTitle>
            <DialogDescription>Give this chat a name you&apos;ll recognize later.</DialogDescription>
          </DialogHeader>
          {target && dialog?.kind === 'rename' && <RenameForm key={target.id} id={target.id} initial={target.title} onDone={close} />}
        </DialogContent>
      </Dialog>

      <AlertDialog open={dialog?.kind === 'delete' && !!target} onOpenChange={(o) => !o && close()}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete conversation?</AlertDialogTitle>
            <AlertDialogDescription>
              &ldquo;{target?.title}&rdquo; and all of its messages will be permanently deleted. This can&apos;t be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <Button
              variant="destructive"
              onClick={() => {
                if (target) {
                  remove(target.id)
                  toast.success('Conversation deleted')
                }
                close()
              }}
            >
              Delete
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
