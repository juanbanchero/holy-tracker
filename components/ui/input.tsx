import * as React from 'react'
import { cn } from '@/lib/utils'

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          // Minimal input styles - clean and professional
          'flex h-9 w-full rounded-[6px] border border-border bg-background px-3 py-2',
          'text-[14px] leading-none',
          'transition-[border-color] duration-[100ms] ease-out',
          'placeholder:text-muted',
          'hover:border-border-hover',
          'focus:border-foreground focus:outline-none',
          'disabled:cursor-not-allowed disabled:opacity-50',
          // Remove Safari default styling
          'appearance-none',
          className
        )}
        ref={ref}
        {...props}
      />
    )
  }
)
Input.displayName = 'Input'

export { Input }