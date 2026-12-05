export interface EmbeddedVideo {
  playerUrl: string
  linkUrl: string
}

export function safeHttpsUrl(value: unknown): string | undefined {
  if (typeof value !== 'string' || value !== value.trim() || /[\u0000-\u0020\\]/.test(value)) return
  try {
    const url = new URL(value)
    if (url.protocol !== 'https:' || !url.hostname || url.username || url.password || url.port) return
    return url.href
  } catch {
    return
  }
}

export function parseEmbeddedVideo(value: unknown): EmbeddedVideo | undefined {
  const linkUrl = safeHttpsUrl(value)
  if (!linkUrl) return
  const url = new URL(linkUrl)
  const host = url.hostname
  let id: string | null = null

  if (host === 'youtu.be') {
    id = /^\/([A-Za-z0-9_-]{11})\/?$/.exec(url.pathname)?.[1] ?? null
  } else if (['youtube.com', 'www.youtube.com', 'm.youtube.com'].includes(host)) {
    if (url.pathname === '/watch' && url.searchParams.getAll('v').length === 1) {
      id = url.searchParams.get('v')
    } else {
      id = /^\/(?:embed|shorts)\/([A-Za-z0-9_-]{11})\/?$/.exec(url.pathname)?.[1] ?? null
    }
  }
  if (id && /^[A-Za-z0-9_-]{11}$/.test(id)) {
    return {playerUrl: `https://www.youtube-nocookie.com/embed/${id}`, linkUrl}
  }
}

export function isFacebookUrl(value: string): boolean {
  const host = new URL(value).hostname
  return ['facebook.com', 'www.facebook.com', 'm.facebook.com', 'fb.watch', 'www.fb.watch'].includes(host)
}
