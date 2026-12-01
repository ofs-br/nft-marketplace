export function getSafeInternalRedirect(value: unknown, fallback = '/') {
  if (typeof value !== 'string') return fallback
  if (!value.startsWith('/')) return fallback
  if (value.startsWith('//')) return fallback
  if (value.includes('\\')) return fallback
  return value
}

export function buildLoginRedirect(currentPath: string) {
  const redirect = getSafeInternalRedirect(currentPath, '/')
  return { to: '/login' as const, search: { redirect } }
}
