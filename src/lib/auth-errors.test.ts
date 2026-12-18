import { describe, expect, it } from 'vitest'
import { safeCallbackUrl, signInErrorMessage, SIGN_IN_PATH } from './auth-errors'

describe('signInErrorMessage', () => {
  it('has no message without an error', () => {
    expect(signInErrorMessage(undefined)).toBeNull()
    expect(signInErrorMessage('')).toBeNull()
  })

  it('explains the codes a learner can act on', () => {
    expect(signInErrorMessage('AccessDenied')).toMatch(/cancelled or not allowed/)
    expect(signInErrorMessage('OAuthAccountNotLinked')).toMatch(/option you used before/)
    expect(signInErrorMessage('Configuration')).toMatch(/unavailable right now/)
  })

  it('falls back to a plain retry message for any other code', () => {
    for (const code of ['OAuthCallback', 'OAuthSignin', 'Callback', 'issuer must be configured']) {
      expect(signInErrorMessage(code)).toMatch(/couldn't finish signing you in/)
    }
  })
})

describe('safeCallbackUrl', () => {
  const own = ['https://www.memoized.io']

  it('keeps paths on this site', () => {
    expect(safeCallbackUrl('/courses/js-track?x=1#a', own)).toBe('/courses/js-track?x=1#a')
    expect(safeCallbackUrl('https://www.memoized.io/premium', own)).toBe('/premium')
  })

  it('drops anything that could leave the site', () => {
    for (const value of [
      'https://evil.example/premium',
      '//evil.example/x',
      '/\\evil.example',
      'javascript:alert(1)',
      'courses',
      'http://www.memoized.io/premium',
    ]) {
      expect(safeCallbackUrl(value, own)).toBeUndefined()
    }
  })

  it('never sends someone back to sign-in or the auth API', () => {
    expect(safeCallbackUrl(`${SIGN_IN_PATH}?error=x`, own)).toBeUndefined()
    expect(safeCallbackUrl('/api/auth/signin', own)).toBeUndefined()
  })
})
