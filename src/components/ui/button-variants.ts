import { tv, type VariantProps } from 'tailwind-variants'

export const buttonVariants = tv({
  base: 'inline-flex items-center justify-center whitespace-nowrap font-mono transition-colors duration-[120ms] ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:pointer-events-none disabled:opacity-50',
  variants: {
    variant: {
      primary:
        'gap-2 rounded-sm bg-primary px-6 py-3 text-label-lg font-bold text-primary-foreground hover:bg-accent active:bg-accent-active',
      'with-icon':
        'gap-2 rounded-sm bg-primary px-4 py-2.5 text-label-md font-medium text-primary-foreground hover:bg-accent active:bg-accent-active',
      icon: 'h-control w-control rounded-sm bg-surface-card border border-outline text-foreground hover:bg-surface-raised hover:border-outline-variant',
      outline:
        'gap-2 rounded-sm border border-outline bg-transparent px-4 py-2.5 text-label-md font-medium text-foreground hover:bg-surface-raised hover:border-outline-variant',
      ghost:
        'gap-2 rounded-sm bg-transparent px-4 py-2.5 text-label-md font-medium text-text-secondary hover:bg-surface-card hover:text-foreground',
      default:
        'gap-2 rounded-sm bg-primary px-6 py-3 text-label-lg font-bold text-primary-foreground hover:bg-accent active:bg-accent-active',
    },
    size: {
      default: '',
      sm: 'px-3 py-2 text-label-sm',
      lg: 'px-8 py-3.5 text-label-lg',
      icon: 'h-control w-control p-0',
    },
  },
  defaultVariants: {
    variant: 'primary',
    size: 'default',
  },
})

export type ButtonVariantProps = VariantProps<typeof buttonVariants>
