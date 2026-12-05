import { tv, type VariantProps } from 'tailwind-variants'

export const textVariants = tv({
  base: 'm-0',
  variants: {
    variant: {
      'display-lg': 'font-mono text-display-lg font-bold max-sm:text-display-lg-mobile',
      'display-sm': 'font-mono text-display-sm font-bold',
      'headline-lg': 'font-mono text-headline-lg font-bold',
      'headline-md': 'font-mono text-headline-md font-bold',
      'title-lg': 'font-mono text-title-lg font-bold',
      'title-md': 'font-mono text-title-md font-bold',
      'body-lg': 'font-mono text-body-lg font-normal',
      'body-md': 'font-mono text-body-md font-normal',
      'label-lg': 'font-mono text-label-lg font-bold',
      'label-md': 'font-mono text-label-md font-medium',
      'label-sm': 'font-mono text-label-sm font-medium',
      caption: 'font-sans text-caption font-semibold',
    },
    tone: {
      default: 'text-foreground',
      secondary: 'text-text-secondary',
      muted: 'text-text-muted',
      primary: 'text-primary',
      success: 'text-success',
      error: 'text-error',
    },
  },
  defaultVariants: {
    variant: 'body-md',
    tone: 'default',
  },
})

export type TextVariantProps = VariantProps<typeof textVariants>
