import { afterEach, describe, expect, it, vi } from 'vitest'
import { createAuthLogger } from './auth-logger'

afterEach(() => vi.restoreAllMocks())

describe('createAuthLogger', () => {
  it('sends the cause, code and provider, and still logs to the console', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
    const capture = vi.fn()
    const cause = new Error('issuer must be configured on the issuer')

    createAuthLogger(capture).error!('OAUTH_CALLBACK_ERROR', {
      error: cause,
      providerId: 'github',
      // Request details NextAuth may include must not be sent.
      body: { code: 'secret-code' },
    } as never)

    expect(capture).toHaveBeenCalledWith(cause, { code: 'OAUTH_CALLBACK_ERROR', provider: 'github' })
    expect(consoleError).toHaveBeenCalledWith(
      '[next-auth][error][OAUTH_CALLBACK_ERROR]',
      expect.stringContaining('#oauth_callback_error'),
      cause.message,
    )
  })

  it('turns a bare Error or message into an Error', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const capture = vi.fn()
    const logger = createAuthLogger(capture)
    const direct = new Error('direct')

    logger.error!('SIGNIN_OAUTH_ERROR', direct as never)
    logger.error!('CLIENT_FETCH_ERROR', { message: 'Failed to fetch' } as never)
    logger.error!('NO_DETAILS', undefined as never)

    expect(capture.mock.calls[0][0]).toBe(direct)
    expect(capture.mock.calls[1][0]).toEqual(new Error('Failed to fetch'))
    expect(capture.mock.calls[2]).toEqual([new Error('NO_DETAILS'), { code: 'NO_DETAILS', provider: undefined }])
  })

  it('never lets reporting break sign-in', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const logger = createAuthLogger(() => {
      throw new Error('sentry down')
    })
    expect(() => logger.error!('OAUTH_CALLBACK_ERROR', new Error('x') as never)).not.toThrow()
  })
})
