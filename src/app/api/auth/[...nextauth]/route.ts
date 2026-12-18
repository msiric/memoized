
import { sendEmail } from '@/services/email'
import {
  createUserWithAccount,
  findAccount,
  findAccountWithUserByProviderAccountId,
} from '@/services/account'
import { SIGN_IN_PATH } from '@/lib/auth-errors'
import { createAuthLogger } from '@/lib/auth-logger'
import { AuthProvider } from '@/types'
import { isProduction } from '@/utils/helpers'
import * as Sentry from '@sentry/nextjs'
import NextAuth, { AuthOptions } from 'next-auth'
import GithubProvider from 'next-auth/providers/github'
import GoogleProvider from 'next-auth/providers/google'

const GITHUB_ID = process.env.AUTH_GITHUB_ID ?? ''
const GITHUB_SECRET = process.env.AUTH_GITHUB_SECRET ?? ''

export const GITHUB_ISSUER = 'https://github.com/login/oauth'

const GOOGLE_ID = process.env.AUTH_GOOGLE_ID ?? ''
const GOOGLE_SECRET = process.env.AUTH_GOOGLE_SECRET ?? ''

export const authOptions: AuthOptions = {
  providers: [
    GithubProvider({
      clientId: GITHUB_ID,
      clientSecret: GITHUB_SECRET,
      // GitHub now returns its issuer (`iss`, RFC 9207) on the sign-in
      // callback, and openid-client rejects an `iss` unless the provider names
      // the issuer it expects: every GitHub sign-in failed with "issuer must
      // be configured on the issuer". The value is GitHub's published one
      // (https://github.com/login/oauth/.well-known/openid-configuration).
      issuer: GITHUB_ISSUER,
    }),
    GoogleProvider({
      clientId: GOOGLE_ID,
      clientSecret: GOOGLE_SECRET,
    }),
  ],
  session: {
    strategy: 'jwt',
  },
  // A failed or unfinished sign-in comes back to our own page with a reason,
  // not NextAuth's built-in one.
  pages: {
    signIn: SIGN_IN_PATH,
    error: SIGN_IN_PATH,
  },
  logger: createAuthLogger((error, { code, provider }) => {
    // Sent straight away (not after a dynamic import) so it is queued before
    // the request ends and Sentry flushes.
    if (!isProduction()) return
    Sentry.captureException(error, {
      tags: { area: 'auth', auth_code: code, auth_provider: provider },
    })
  }),
  secret: process.env.NEXTAUTH_SECRET ?? '',
  callbacks: {
    async session({ session, token }) {
      if (session?.user) {
        session.id = token.uid as string
        session.userId = token.userId as string
        session.providerAccountId = token.providerAccountId as string
        session.stripeCustomerId = token.stripeCustomerId as string
        session.provider = token.provider as AuthProvider
      }
      return session
    },
    async signIn({ user, account }) {
      const email = user.email
      const providerAccountId = account?.providerAccountId
      const provider = account?.provider

      if (!email || !providerAccountId || !provider) return false

      const existingAccount = await findAccount(provider, providerAccountId)

      if (existingAccount) {
        if (isProduction()) {
          const Sentry = await import('@sentry/nextjs')
          Sentry.setUser({ id: existingAccount.userId })
        }
        return true
      }

      // Create new user and account with Stripe customer ID
      const newUser = await createUserWithAccount(
        email,
        user.name ?? null,
        user.image ?? null,
        provider,
        providerAccountId,
      )

      if (newUser) {
        if (isProduction()) {
          const Sentry = await import('@sentry/nextjs')
          Sentry.setUser({ id: newUser.id })
          await sendEmail({
            name: newUser.name ?? '',
            to: newUser.email,
            type: 'welcome',
          })
        }
        return true
      }

      return false
    },
    async jwt({ user, token }) {
      if (user) {
        const account = await findAccountWithUserByProviderAccountId(user.id)

        if (account) {
          if (isProduction()) {
            const Sentry = await import('@sentry/nextjs')
            Sentry.setUser({ id: account.user.id })
          }

          token.uid = account.id
          token.providerAccountId = account.providerAccountId
          token.stripeCustomerId = account.user.customer?.stripeCustomerId ?? ''
          token.userId = account.user.id
          token.provider = account.provider
        }
      }
      return token
    },
  },
}

const handler = NextAuth(authOptions)

export { handler as GET, handler as POST }
