'use client'

import { Check, ChevronDown } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { MODELS } from '@/lib/chat/types'
import { useChat } from './chat-provider'

export function ModelSelector() {
  const { currentModel, setModel } = useChat()
  const current = MODELS.find((m) => m.id === currentModel) ?? MODELS[1]

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<Button variant="ghost" className="gap-1.5 px-2.5 text-base font-medium" aria-label={`Model: ${current.name}`} />}
      >
        {current.name}
        <ChevronDown className="size-4 text-muted-foreground" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-72">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Model</DropdownMenuLabel>
          {MODELS.map((m) => (
            <DropdownMenuItem key={m.id} onClick={() => setModel(m.id)} className="items-start gap-3 py-2">
              <div className="flex flex-1 flex-col gap-0.5">
                <span className="font-medium">{m.name}</span>
                <span className="text-xs text-muted-foreground">{m.description}</span>
              </div>
              {m.id === current.id && <Check className="mt-0.5 size-4" />}
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
