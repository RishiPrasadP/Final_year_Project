import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        default: 'bg-navy-900 text-white hover:bg-navy-800 dark:bg-saffron-500 dark:text-navy-950 dark:hover:bg-saffron-400 shadow-sm',
        saffron: 'bg-saffron-500 text-navy-950 hover:bg-saffron-400 font-bold shadow-sm',
        green: 'bg-indiaGreen-600 text-white hover:bg-indiaGreen-700 shadow-sm',
        destructive: 'bg-[#D64545] text-white hover:bg-[#b93838] shadow-sm',
        outline: 'border border-border bg-card hover:bg-muted text-foreground',
        secondary: 'bg-navy-800 text-white hover:bg-navy-700',
        ghost: 'hover:bg-muted text-foreground',
        link: 'text-navy-900 dark:text-saffron-400 underline-offset-4 hover:underline',
      },
      size: {
        default: 'min-h-[44px] px-4 py-2.5',
        sm: 'min-h-[40px] rounded-lg px-3.5 text-xs',
        lg: 'min-h-[48px] rounded-xl px-6 text-sm',
        icon: 'h-11 w-11',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';
    return <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />;
  },
);
Button.displayName = 'Button';

export { Button, buttonVariants };
