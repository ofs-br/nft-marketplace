import { QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider } from '@tanstack/react-router'
import type { QueryClient } from '@tanstack/react-query'
import type { AppRouter } from '@/app/router'
import { Toaster } from '@/components/ui/sonner'
import { AuthDialogProvider } from '@/features/auth/components/auth-dialog-provider'

export function AppProviders({ router, queryClient }: { router: AppRouter; queryClient: QueryClient }) {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthDialogProvider>
        <RouterProvider router={router} />
      </AuthDialogProvider>
      <Toaster />
    </QueryClientProvider>
  )
}
