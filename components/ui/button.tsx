import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const buttonVariants = cva(
  // Base styles - minimal and clean
  'inline-flex items-center justify-center gap-2 whitespace-nowrap font-medium transition-all duration-[100ms] ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98]',
  {
    variants: {
      variant: {
        // Primary - solid black/white with subtle hover
        primary: 'bg-foreground text-background border border-foreground hover:bg-gray-800 dark:hover:bg-gray-200',
        
        // Ghost - transparent with subtle hover background
        ghost: 'text-muted hover:text-foreground hover:bg-surface-hover',
        
        // Outline - simple border
        outline: 'border border-border bg-transparent hover:bg-surface-hover hover:border-border-hover',
        
        // Destructive - for dangerous actions
        destructive: 'bg-accent-red text-white border border-accent-red hover:opacity-90',
      },
      size: {
        default: 'h-8 px-3 text-[13px] rounded-[6px]',
        sm: 'h-7 px-2.5 text-[12px] rounded-[4px]',
        lg: 'h-9 px-4 text-[14px] rounded-[8px]',
        icon: 'h-8 w-8 rounded-[6px]',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'default',
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? 'span' : 'button'
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = 'Button'

export { Button, buttonVariants }