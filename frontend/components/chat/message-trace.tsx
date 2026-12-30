'use client'

import * as React from 'react'
import { Brain, FileText, ListChecks, PenLine, Search, Sparkles, SquareTerminal } from 'lucide-react'
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceDescription,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from '@/components/ui/trace'
import type { StepKind, TraceStep } from '@/lib/chat/types'

const stepIcons: Record<StepKind, React.ComponentType> = {
  think: Brain,
  search: Search,
  read: FileText,
  code: SquareTerminal,
  write: PenLine,
  plan: ListChecks,
}

function StepRow({ step, live }: { step: TraceStep; live: boolean }) {
  const Icon = stepIcons[step.kind]
  const stopped = !live && step.status === 'running'
  const status = stopped ? 'error' : step.status
  const title = stopped ? `Stopped: ${step.activeTitle}` : step.status ? step.activeTitle : step.title

  const line = (
    <TraceLine status={status}>
      <TraceIcon>
        <Icon />
      </TraceIcon>
      <TraceTitle>{title}</TraceTitle>
      {!step.status && step.description && <TraceDescription>{step.description}</TraceDescription>}
    </TraceLine>
  )

  if (!step.detail || step.status) return line

  return (
    <TraceCollapsible>
      <TraceCollapsibleTrigger>{line}</TraceCollapsibleTrigger>
      <TraceCollapsibleContent>
        {step.output ? (
          <pre className="overflow-x-auto rounded-lg bg-muted px-3 py-2 font-mono text-xs leading-relaxed text-foreground">
            {step.detail}
          </pre>
        ) : (
          <p className="text-sm">{step.detail}</p>
        )}
      </TraceCollapsibleContent>
    </TraceCollapsible>
  )
}

function summarize(steps: TraceStep[], live: boolean, thoughtMs?: number) {
  const current = steps.find((s) => s.status === 'running')
  if (live && current) return { title: current.activeTitle, running: true }
  if (!live && current) return { title: 'Stopped working', running: false }
  const seconds = Math.max(1, Math.round((thoughtMs ?? 0) / 1000))
  return { title: thoughtMs ? `Worked for ${seconds}s` : `Worked through ${steps.length} steps`, running: false }
}

export function MessageTrace({ steps, live, thoughtMs }: { steps: TraceStep[]; live: boolean; thoughtMs?: number }) {
  const [open, setOpen] = React.useState<boolean>()
  const visible = live ? steps : steps.filter((s) => s.status !== 'pending')
  const { title, running } = summarize(steps, live, thoughtMs)
  if (!visible.length) return null

  return (
    <Trace>
      <TraceCollapsible open={open ?? running} onOpenChange={setOpen}>
        <TraceCollapsibleTrigger>
          <TraceLine status={running ? 'running' : undefined}>
            <TraceIcon>
              <Sparkles />
            </TraceIcon>
            <TraceTitle>{title}</TraceTitle>
          </TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent keepMounted>
          <Trace>
            {visible.map((step) => (
              <StepRow key={step.id} step={step} live={live} />
            ))}
          </Trace>
        </TraceCollapsibleContent>
      </TraceCollapsible>
    </Trace>
  )
}
