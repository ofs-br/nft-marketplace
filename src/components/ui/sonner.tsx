import { Toaster as SonnerToaster } from "sonner"

export function Toaster() {
  return (
    <SonnerToaster
      theme="dark"
      position="bottom-right"
      toastOptions={{
        classNames: {
          toast:
            "border border-border bg-card text-foreground font-mono text-body-sm shadow-lg",
          description: "text-text-secondary",
          actionButton: "bg-primary text-primary-foreground",
          cancelButton: "bg-surface-raised text-foreground",
          error: "border-error/50",
          success: "border-success/50",
        },
      }}
    />
  )
}
