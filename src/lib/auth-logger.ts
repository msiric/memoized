import type { LoggerInstance } from 'next-auth'

type Capture = (error: Error, context: { code: string; provider?: string }) => void

/** The cause NextAuth hands the logger, as an Error. */
export function authErrorCause(code: string, metadata: unknown): Error {
  if (metadata instanceof Error) return metadata
  if (metadata && typeof metadata === 'object') {
    const { error, message } = metadata as { error?: unknown; message?: unknown }
    if (error instanceof Error) return error
    if (typeof message === 'string') return new Error(message)
  }
  return new Error(code)
}

function providerOf(metadata: unknown) {
  if (!metadata || typeof metadata !== 'object') return undefined
  const { providerId } = metadata as { providerId?: unknown }
  return typeof providerId === 'string' ? providerId : undefined
}

/**
 * NextAuth's logger, so a failed sign-in reaches Sentry as well as the Vercel
 * log (which keeps about an hour). Only the error, its NextAuth code and the
 * provider are sent: the rest of the metadata can hold request details.
 */
export function createAuthLogger(capture: Capture): Partial<LoggerInstance> {
  return {
    error(code, metadata) {
      const cause = authErrorCause(code, metadata)
      console.error(
        `[next-auth][error][${code}]`,
        `\nhttps://next-auth.js.org/errors#${code.toLowerCase()}`,
        cause.message,
      )
      try {
        capture(cause, { code, provider: providerOf(metadata) })
      } catch {
        // Reporting must never break sign-in.
      }
    },
    warn(code) {
      console.warn(
        `[next-auth][warn][${code}]`,
        `\nhttps://next-auth.js.org/warnings#${code.toLowerCase()}`,
      )
    },
  }
}
