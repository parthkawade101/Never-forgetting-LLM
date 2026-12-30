'use client'

import * as React from 'react'
import { Check, Copy } from 'lucide-react'
import { highlight } from 'sugar-high'
import { Button } from '@/components/ui/button'
import { copyText } from '@/lib/chat/utils'

const HIGHLIGHTABLE = new Set(['js', 'jsx', 'ts', 'tsx', 'javascript', 'typescript', 'json', 'css', 'bash', 'sh', 'python', 'py', 'sql', 'html'])

export function CodeBlock({ code, language }: { code: string; language?: string }) {
  const [copied, setCopied] = React.useState(false)
  const html = React.useMemo(
    () => (!language || HIGHLIGHTABLE.has(language) ? highlight(code) : null),
    [code, language],
  )

  async function onCopy() {
    if (await copyText(code, 'Code copied')) {
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    }
  }

  return (
    <div className="group/code my-4 overflow-hidden rounded-xl border bg-muted/40">
      <div className="flex items-center justify-between border-b bg-muted/60 py-1 pr-1 pl-4">
        <span className="font-mono text-xs text-muted-foreground">{language || 'text'}</span>
        <Button variant="ghost" size="sm" onClick={onCopy} className="h-7 gap-1.5 text-xs text-muted-foreground">
          {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
          {copied ? 'Copied' : 'Copy'}
        </Button>
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-relaxed">
        {html ? <code dangerouslySetInnerHTML={{ __html: html }} /> : <code>{code}</code>}
      </pre>
    </div>
  )
}
