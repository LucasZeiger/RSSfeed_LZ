export function safeLink(url: string | undefined) {
  try {
    if (!url) return undefined
    const parsed = new URL(url)
    return ['http:', 'https:'].includes(parsed.protocol) ? url : undefined
  } catch {
    return undefined
  }
}
