import { tv, type VariantProps } from 'tailwind-variants'

export const buttonVariants = tv({
  base: 'inline-flex items-center justify-center whitespace-nowrap font-mono transition-colors duration-[120ms] ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:pointer-events-none disabled:opacity-50',
  variants: {
    variant: {
      primary:
        'gap-2 rounded bg-primary px-6 py-3 text-[15px] font-bold leading-5 text-primary-foreground hover:bg-[#DD9A5F] active:bg-[#C47B3E]',
      'with-icon':
        'gap-2 rounded bg-primary px-4 py-2.5 text-[14px] font-medium leading-[18px] text-primary-foreground hover:bg-[#DD9A5F] active:bg-[#C47B3E]',
      icon: 'h-10 w-10 rounded bg-surface-card border border-outline text-foreground hover:bg-surface-raised hover:border-outline-variant',
      outline:
        'gap-2 rounded border border-outline bg-transparent px-4 py-2.5 text-[14px] font-medium leading-[18px] text-foreground hover:bg-surface-raised hover:border-outline-variant',
      ghost:
        'gap-2 rounded bg-transparent px-4 py-2.5 text-[14px] font-medium leading-[18px] text-text-secondary hover:bg-surface-card hover:text-foreground',
      default:
        'gap-2 rounded bg-primary px-6 py-3 text-[15px] font-bold leading-5 text-primary-foreground hover:bg-[#DD9A5F] active:bg-[#C47B3E]',
    },
    size: {
      default: '',
      sm: 'px-3 py-2 text-[12px] leading-4',
      lg: 'px-8 py-3.5 text-[15px] leading-5',
      icon: 'h-10 w-10 p-0',
    },
  },
  defaultVariants: {
    variant: 'primary',
    size: 'default',
  },
})

export type ButtonVariantProps = VariantProps<typeof buttonVariants>
