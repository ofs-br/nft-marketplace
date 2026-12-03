import * as React from 'react'
import * as SliderPrimitive from '@radix-ui/react-slider'
import { cn } from '@/shared/lib/utils'

type SliderProps = React.ComponentPropsWithoutRef<typeof SliderPrimitive.Root> & {
  thumbLabels?: string[]
}

const Slider = React.forwardRef<React.ElementRef<typeof SliderPrimitive.Root>, SliderProps>(
  ({ className, thumbLabels = [], ...props }, ref) => {
    const values = props.value ?? props.defaultValue ?? [0]
    return (
      <SliderPrimitive.Root
        ref={ref}
        className={cn('relative flex w-full touch-none select-none items-center py-2', className)}
        {...props}
      >
        <SliderPrimitive.Track className="relative h-1 w-full grow overflow-hidden rounded-full bg-[#55321f]">
          <SliderPrimitive.Range className="absolute h-full bg-[#d28a4c]" />
        </SliderPrimitive.Track>
        {values.map((_, index) => (
          <SliderPrimitive.Thumb
            key={index}
            aria-label={thumbLabels[index] ?? `Valor ${index + 1}`}
            className="block h-[15px] w-[15px] rounded-full border-[3px] border-[#140d0a] bg-[#d28a4c] shadow-[0_0_0_6px_rgba(20,13,10,0)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e89b55] focus-visible:ring-offset-2 focus-visible:ring-offset-[#241612] disabled:pointer-events-none disabled:opacity-50"
          />
        ))}
      </SliderPrimitive.Root>
    )
  },
)
Slider.displayName = SliderPrimitive.Root.displayName

export { Slider }
