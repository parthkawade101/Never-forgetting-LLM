'use client'

import * as React from 'react'
import ReactMarkdown, { type Components } from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { CodeBlock } from './code-block'

const components: Components = {
  pre({ children }) {
    const child = React.Children.toArray(children)[0]
    if (React.isValidElement<{ className?: string; children?: React.ReactNode }>(child)) {
      const language = /language-(\w+)/.exec(child.props.className ?? '')?.[1]
      const code = String(child.props.children ?? '').replace(/\n$/, '')
      return <CodeBlock code={code} language={language} />
    }
    return <pre>{children}</pre>
  },
  code({ children }) {
    return <code className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-[0.85em]">{children}</code>
  },
  h1: ({ children }) => <h1 className="mt-6 mb-3 text-xl font-semibold tracking-tight first:mt-0">{children}</h1>,
  h2: ({ children }) => <h2 className="mt-6 mb-3 text-lg font-semibold tracking-tight first:mt-0">{children}</h2>,
  h3: ({ children }) => <h3 className="mt-5 mb-2 text-base font-semibold first:mt-0">{children}</h3>,
  p: ({ children }) => <p className="my-3 leading-relaxed first:mt-0 last:mb-0">{children}</p>,
  ul: ({ children, className }) => (
    <ul className={className?.includes('contains-task-list') ? 'my-3 flex flex-col gap-1.5' : 'my-3 flex list-disc flex-col gap-1.5 pl-6 marker:text-muted-foreground'}>
      {children}
    </ul>
  ),
  ol: ({ children }) => <ol className="my-3 flex list-decimal flex-col gap-1.5 pl-6 marker:text-muted-foreground">{children}</ol>,
  li: ({ children }) => <li className="pl-1 leading-relaxed [&>input]:mr-2 [&>input]:align-middle">{children}</li>,
  blockquote: ({ children }) => (
    <blockquote className="my-4 border-l-2 border-border pl-4 text-muted-foreground [&_p]:my-1">{children}</blockquote>
  ),
  a: ({ children, href }) => (
    <a href={href} target="_blank" rel="noopener noreferrer" className="font-medium underline underline-offset-4 hover:text-muted-foreground">
      {children}
    </a>
  ),
  hr: () => <hr className="my-6 border-border" />,
  table: ({ children }) => (
    <div className="my-4 overflow-x-auto rounded-xl border">
      <table className="w-full border-collapse text-sm">{children}</table>
    </div>
  ),
  thead: ({ children }) => <thead className="bg-muted/60">{children}</thead>,
  th: ({ children }) => <th className="border-b px-4 py-2.5 text-left font-medium">{children}</th>,
  td: ({ children }) => <td className="border-b px-4 py-2.5 align-top [tr:last-child_&]:border-b-0">{children}</td>,
  strong: ({ children }) => <strong className="font-semibold">{children}</strong>,
}

export const Markdown = React.memo(function Markdown({ content }: { content: string }) {
  return (
    <div className="text-[15px] text-foreground">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {content}
      </ReactMarkdown>
    </div>
  )
})
