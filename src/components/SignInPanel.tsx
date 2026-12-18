'use client'

import { LogoIcon } from '@/components/Logo'
import { APP_NAME } from '@/constants'
import { trackLearningEvent } from '@/lib/analytics'
import clsx from 'clsx'
import { signIn } from 'next-auth/react'
import { useState } from 'react'
import { FaGithub, FaGoogle } from 'react-icons/fa'

type Provider = 'google' | 'github'

/**
 * The sign-in card: the modal shows it over the page, and /sign-in shows it on
 * its own with the reason a sign-in failed.
 */
export const SignInPanel = ({
  initialError = null,
  callbackUrl,
}: {
  initialError?: string | null
  /** Where to land after signing in. Defaults to the current page. */
  callbackUrl?: string
}) => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(initialError)

  const handleClick = async (provider: Provider) => {
    try {
      setLoading(true)
      setError(null)
      trackLearningEvent('auth_started', { provider, source: 'sign_in' })
      await signIn(provider, callbackUrl ? { callbackUrl } : undefined)
    } catch (_error) {
      setLoading(false)
      setError('Something went wrong while trying to authenticate you')
    }
  }

  return (
    <>
      {/* Header */}
      <div className="mb-8 text-center">
        <div className="mb-4 inline-flex rounded-2xl bg-zinc-800 p-3">
          <LogoIcon className="h-10 w-10" />
        </div>
        <h2 className="text-xl font-semibold text-white">
          Welcome to {APP_NAME}
        </h2>
        <p className="mt-2 text-sm text-zinc-400">
          Sign in to save your learning progress
        </p>
      </div>

      {/* Error message */}
      {error && (
        <div
          role="alert"
          className="mb-4 rounded-lg bg-red-500/10 px-4 py-3 text-center text-sm text-red-400"
        >
          {error}
        </div>
      )}

      {/* Auth buttons */}
      <div className="space-y-3">
        <button
          disabled={loading}
          onClick={() => handleClick('google')}
          className={clsx(
            'group flex h-11 w-full items-center justify-center gap-2.5 rounded-xl bg-white px-4 text-sm font-medium text-zinc-900 transition-all hover:bg-zinc-100',
            loading && 'cursor-not-allowed opacity-50'
          )}
        >
          <FaGoogle className="h-4 w-4 flex-shrink-0" />
          <span className="truncate">Continue with Google</span>
        </button>

        <button
          disabled={loading}
          onClick={() => handleClick('github')}
          className={clsx(
            'group flex h-11 w-full items-center justify-center gap-2.5 rounded-xl bg-zinc-800 px-4 text-sm font-medium text-white transition-all hover:bg-zinc-700',
            loading && 'cursor-not-allowed opacity-50'
          )}
        >
          <FaGithub className="h-4 w-4 flex-shrink-0" />
          <span className="truncate">Continue with GitHub</span>
        </button>
      </div>

      {/* Divider */}
      <div className="my-6 flex items-center">
        <div className="h-px flex-1 bg-zinc-800" />
        <div className="h-px flex-1 bg-zinc-800" />
      </div>

      {/* Terms */}
      <p className="text-center text-xs leading-relaxed text-zinc-500">
        By continuing, you agree to the{' '}
        <a href="/terms" className="text-zinc-400 underline underline-offset-2 hover:text-white">
          Terms of Use
        </a>{' '}
        and{' '}
        <a href="/privacy" className="text-zinc-400 underline underline-offset-2 hover:text-white">
          Privacy Policy
        </a>
      </p>
    </>
  )
}
