import { Eye, EyeOff } from 'lucide-react'
import { cn } from '@/shared/lib/utils'

interface PasswordVisibilityButtonProps {
  visible: boolean
  onToggle: () => void
  className?: string
}

export function PasswordVisibilityButton({
  visible,
  onToggle,
  className,
}: PasswordVisibilityButtonProps) {
  return (
    <button
      type="button"
      aria-label={visible ? 'Ocultar senha' : 'Mostrar senha'}
      aria-pressed={visible}
      onClick={onToggle}
      className={cn(
        'absolute right-1 top-1 flex h-control-xs w-control-xs items-center justify-center rounded-sm text-secondary transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
        className,
      )}
    >
      {visible ? (
        <EyeOff size={18} aria-hidden="true" />
      ) : (
        <Eye size={18} aria-hidden="true" />
      )}
    </button>
  )
}
