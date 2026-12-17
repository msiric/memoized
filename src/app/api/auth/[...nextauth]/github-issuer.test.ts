// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { createRequire } from 'node:module'
import { authOptions, GITHUB_ISSUER } from './route'

// next-auth does not export its client factory; load the very file it runs.
const { openidClient } = createRequire(import.meta.url)(require.resolve('next-auth').replace(/index\.js$/, 'core/lib/oauth/client.js'))

// The callback check runs in openid-client before any network call: a GitHub
// callback that carries `iss` must pass it, and a foreign issuer must still fail.
// As next-auth merges a provider: its defaults, then the options the app passed.
const raw = () => authOptions.providers.find((p) => p.id === 'github') as any
const github = (overrides: Record<string, unknown> = {}) => ({
  ...raw(), ...raw().options,
  // An unreachable token endpoint: reaching it means the issuer check passed.
  token: { url: 'http://127.0.0.1:9/token' },
  ...overrides,
  clientId: 'test-client', clientSecret: 'test-secret', callbackUrl: 'http://127.0.0.1:9/api/auth/callback/github',
})
const callback = async (provider: any, iss: string) => {
  const client = await openidClient({ provider } as any)
  return client.oauthCallback(provider.callbackUrl, { code: 'c', state: 's', iss }, { state: 's' })
}

describe('GitHub sign-in callback', () => {
  it('names GitHub\'s published issuer', () => {
    expect(github().issuer).toBe(GITHUB_ISSUER)
  })
  it('accepts a callback carrying GitHub\'s iss (the token request is next)', async () => {
    const provider = github()
    await expect(callback(provider, GITHUB_ISSUER)).rejects.toThrow(/ECONNREFUSED|connect/)
  })
  it('without the issuer, fails exactly as production did', async () => {
    const provider = github({ issuer: undefined })
    await expect(callback(provider, GITHUB_ISSUER)).rejects.toThrow('issuer must be configured on the issuer')
  })
  it('still rejects a callback from another issuer', async () => {
    const provider = github()
    await expect(callback(provider, 'https://evil.example')).rejects.toThrow(/iss mismatch/)
  })
})
