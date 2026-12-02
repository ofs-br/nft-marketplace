import { tv, type VariantProps } from 'tailwind-variants'

export const textVariants = tv({
  base: 'm-0',
  variants: {
    variant: {
      'display-lg': 'font-mono text-[43px] font-bold leading-[54px] tracking-[-0.5px] max-[640px]:text-[28px] max-[640px]:leading-[36px] max-[640px]:tracking-[-0.25px]',
      'display-sm': 'font-mono text-[32px] font-bold leading-[40px] tracking-[-0.25px]',
      'headline-lg': 'font-mono text-[26px] font-bold leading-[34px]',
      'headline-md': 'font-mono text-[22px] font-bold leading-[29px]',
      'title-lg': 'font-mono text-[20px] font-bold leading-[26px]',
      'title-md': 'font-mono text-[18px] font-bold leading-[24px]',
      'body-lg': 'font-mono text-[16px] font-normal leading-[24px]',
      'body-md': 'font-mono text-[14px] font-normal leading-[22px]',
      'label-lg': 'font-mono text-[15px] font-bold leading-[20px]',
      'label-md': 'font-mono text-[14px] font-medium leading-[18px]',
      'label-sm': 'font-mono text-[12px] font-medium leading-[16px]',
      caption: 'font-sans text-[12px] font-semibold leading-[16px]',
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
