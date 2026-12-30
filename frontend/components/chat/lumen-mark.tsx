import { cn } from '@/lib/utils'

export function LumenMark({ className, animated }: { className?: string; animated?: boolean }) {
  return (
    <div
      aria-hidden="true"
      className={cn('flex items-center justify-center rounded-full border bg-background text-foreground', className)}
    >
      <svg viewBox="0 0 24 24" className={cn('size-[60%]', animated && 'animate-spin [animation-duration:3s]')} fill="none">
        <circle cx="12" cy="12" r="3" fill="currentColor" />
        <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 3.3" />
      </svg>
    </div>
  )
}
