import { useRef } from 'react'
import { Image as ImageIcon } from 'lucide-react'
import avatarAva from '@/assets/avatar/avatar-ava.svg'
import avatarLeo from '@/assets/avatar/avatar-leo.svg'
import { Button } from '@/components/ui/button'
import { FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { useFormContext } from 'react-hook-form'
import type { ProfileFormValues } from '../profile-schema'
import { cn } from '@/shared/lib/utils'

const presets = [
  { id: 'ava', label: 'Ava', src: avatarAva },
  { id: 'leo', label: 'Leo', src: avatarLeo },
]

export function AvatarField({ disabled }: { disabled?: boolean }) {
  const form = useFormContext<ProfileFormValues>()
  const urlInputRef = useRef<HTMLInputElement>(null)

  return (
    <FormField
      control={form.control}
      name="avatarUrl"
      render={({ field }) => (
        <FormItem className="gap-gutter-sm">
          <FormLabel className="font-mono text-label-sm font-medium text-text-secondary">
            Avatar
          </FormLabel>
          <div className="flex flex-wrap items-center gap-gutter-md">
            <div
              className="flex h-avatar w-avatar shrink-0 items-center justify-center overflow-hidden rounded-full border border-outline bg-surface-raised"
              aria-hidden="true"
            >
              {field.value ? (
                <img src={field.value} alt="" className="h-full w-full object-cover" />
              ) : (
                <ImageIcon size={20} className="text-text-muted" />
              )}
            </div>

            <div className="flex flex-wrap items-center gap-gutter-sm">
              <Button
                type="button"
                size="sm"
                disabled={disabled}
                onClick={() => urlInputRef.current?.focus()}
              >
                Alterar
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={disabled || !field.value}
                onClick={() => field.onChange('')}
              >
                Remover
              </Button>
            </div>

            <div className="flex items-center gap-gutter-sm">
              {presets.map((preset) => {
                const selected = field.value === preset.src
                return (
                  <button
                    key={preset.id}
                    type="button"
                    aria-label={`Usar avatar ${preset.label}`}
                    aria-pressed={selected}
                    disabled={disabled}
                    onClick={() => field.onChange(preset.src)}
                    className={cn(
                      'overflow-hidden rounded-full border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-50',
                      selected ? 'border-primary' : 'border-outline hover:border-outline-variant',
                    )}
                  >
                    <img
                      src={preset.src}
                      alt=""
                      className="h-avatar-preset w-avatar-preset object-cover"
                    />
                  </button>
                )
              })}
            </div>
          </div>

          <Input
            {...field}
            ref={(element) => {
              field.ref(element)
              urlInputRef.current = element
            }}
            type="url"
            inputMode="url"
            placeholder="https://… ou /avatar.svg"
            aria-label="URL do avatar"
            className="h-control rounded-control border-outline bg-background px-4 font-mono text-body-md text-foreground placeholder:text-text-muted focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 aria-invalid:border-error aria-invalid:ring-error/20"
            disabled={disabled}
          />
          <FormMessage role="alert" className="text-helper" />
        </FormItem>
      )}
    />
  )
}
