// NextAuth sends a failed sign-in to `pages.error` (and an unfinished one to
// `pages.signIn`) with a short code in `?error=`. These turn that code into
// something a learner can act on.
// https://next-auth.js.org/configuration/pages#error-codes

import { SITE } from '@/constants'

export const SIGN_IN_PATH = '/sign-in'

function siteOrigins() {
  return [SITE.url, process.env.NEXTAUTH_URL]
    .filter((url): url is string => Boolean(url))
    .flatMap((url) => {
      try {
        return [new URL(url).origin]
      } catch {
        return []
      }
    })
}

const TRY_AGAIN = 'Please try again, or continue with the other option.'

const MESSAGES: Record<string, string> = {
  AccessDenied: `Sign-in was cancelled or not allowed. ${TRY_AGAIN}`,
  Configuration:
    'Sign-in is unavailable right now. Please try again in a few minutes.',
  OAuthAccountNotLinked:
    'This email already belongs to an account. Continue with the option you used before.',
  SessionRequired: 'Please sign in to continue.',
}

const FALLBACK = `We couldn't finish signing you in. ${TRY_AGAIN}`

/** The message for a NextAuth `?error=` code, or null when there is none. */
export function signInErrorMessage(code: string | null | undefined) {
  if (!code) return null
  return MESSAGES[code] ?? FALLBACK
}

/**
 * Keeps a `callbackUrl` only when it is a path on this site, so the page can't
 * be used to send someone elsewhere after signing in.
 */
export function safeCallbackUrl(
  value: string | null | undefined,
  ownOrigins: string[] = siteOrigins(),
) {
  if (!value) return undefined
  let path: string
  if (/^[a-z][a-z\d+.-]*:/i.test(value)) {
    // NextAuth passes an absolute URL on our own origin.
    let url: URL
    try {
      url = new URL(value)
    } catch {
      return undefined
    }
    if (!ownOrigins.includes(url.origin)) return undefined
    path = `${url.pathname}${url.search}${url.hash}`
  } else {
    path = value
  }
  if (!path.startsWith('/') || path.startsWith('//') || path.includes('\\')) {
    return undefined
  }
  if (path.startsWith(SIGN_IN_PATH) || path.startsWith('/api/auth')) return undefined
  return path
}
