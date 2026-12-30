import { cn } from '@/lib/utils'

export function Kbd({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <kbd
      className={cn(
        'hidden rounded border bg-background px-1.5 font-[system-ui] text-[11px] leading-4 text-muted-foreground md:inline-block',
        className,
      )}
    >
      {children}
    </kbd>
  )
}
