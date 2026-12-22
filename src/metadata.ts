export const origin = 'https://v3labs.netlify.app'
export const publicPages = new Map([
  ['/', 'V3Labs - Synthetic Medical Report Generator'],
  ['/sources', 'Scientific Sources | V3Labs'],
  ['/about', 'About V3Labs'],
])

export function metadata(pathname: string) {
  const path = pathname.replace(/\/+$/, '') || '/'
  const title = publicPages.get(path)
  const url = origin + (title ? path : '/')
  return {
    canonical: title ? url : undefined,
    tags: {
      robots: title ? 'index,follow' : 'noindex,follow',
      'og:url': url,
      'og:title': title ?? publicPages.get('/')!,
      'twitter:title': title ?? publicPages.get('/')!,
    },
  }
}
