import { SignInPanel } from '@/components/SignInPanel'
import { safeCallbackUrl, signInErrorMessage } from '@/lib/auth-errors'

type SearchParams = Record<string, string | string[] | undefined>

const first = (value: string | string[] | undefined) =>
  Array.isArray(value) ? value[0] : value

/**
 * NextAuth's `pages.signIn` and `pages.error`: a failed or unfinished sign-in
 * lands here, on our own card with a reason, rather than NextAuth's built-in
 * page.
 */
export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams> | SearchParams
}) {
  const params = await searchParams
  const error = signInErrorMessage(first(params.error))
  const callbackUrl = safeCallbackUrl(first(params.callbackUrl)) ?? '/'

  return (
    <div className="mx-auto w-full max-w-sm px-4 py-16">
      <div className="rounded-2xl border border-zinc-700/50 bg-zinc-900 p-8 shadow-2xl">
        <SignInPanel
          initialError={error}
          callbackUrl={callbackUrl}
        />
      </div>
    </div>
  )
}
