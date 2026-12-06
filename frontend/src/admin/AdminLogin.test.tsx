import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { AdminLogin } from './AdminLogin'

describe('AdminLogin', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('signs in with the entered credentials and reports the session', async () => {
    const session = { user: { id: 'u1', email: 'admin@solvix.test', displayName: 'Admin', role: 'admin' }, csrfToken: 'c'.repeat(64), expiresAt: new Date().toISOString() }
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify(session), { status: 200, headers: { 'Content-Type': 'application/json' } }))
    vi.stubGlobal('fetch', fetchMock)
    const onSignedIn = vi.fn()
    render(<AdminLogin onSignedIn={onSignedIn} />)

    await userEvent.type(screen.getByLabelText('Email'), 'admin@solvix.test')
    await userEvent.type(screen.getByLabelText('Password'), 'Admin-only-password-123')
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }))

    await waitFor(() => expect(onSignedIn).toHaveBeenCalledWith(session))
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit]
    expect(url).toBe('/api/admin/login')
    expect(JSON.parse(init.body as string)).toEqual({ email: 'admin@solvix.test', password: 'Admin-only-password-123' })
  })

  it('shows a generic error and keeps the email when sign-in fails', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify({ error: 'Email or password is incorrect.' }), { status: 401, headers: { 'Content-Type': 'application/json' } })))
    const onSignedIn = vi.fn()
    render(<AdminLogin onSignedIn={onSignedIn} />)

    await userEvent.type(screen.getByLabelText('Email'), 'someone@solvix.test')
    await userEvent.type(screen.getByLabelText('Password'), 'wrong-password-1234')
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Email or password is incorrect.')
    expect(onSignedIn).not.toHaveBeenCalled()
    expect(screen.getByLabelText('Email')).toHaveValue('someone@solvix.test')
  })
})
