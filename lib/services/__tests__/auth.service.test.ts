/**
 * Unit tests for AuthService
 *
 * Validates: Requirements 1.1, 1.2, 1.3, 1.4, 1.5, 1.6
 *
 * These tests mock the Supabase browser client so no real network calls are made.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest'

// ---------------------------------------------------------------------------
// Mock @/lib/supabase/client BEFORE importing AuthService.
//
// vi.mock() is hoisted to the top of the file by Vitest, so we cannot
// reference variables declared with `const` in the factory (temporal dead
// zone). Instead we expose the mock functions through a shared object that
// is initialised synchronously before the factory runs.
// ---------------------------------------------------------------------------

// Shared mock-function container — plain object, no `const` TDZ issue.
const authMocks = {
  signUp: vi.fn(),
  signInWithPassword: vi.fn(),
  signOut: vi.fn(),
  resetPasswordForEmail: vi.fn(),
  getUser: vi.fn(),
}

vi.mock('@/lib/supabase/client', () => ({
  createClient: () => ({
    auth: {
      signUp: (...args: unknown[]) => authMocks.signUp(...args),
      signInWithPassword: (...args: unknown[]) => authMocks.signInWithPassword(...args),
      signOut: (...args: unknown[]) => authMocks.signOut(...args),
      resetPasswordForEmail: (...args: unknown[]) => authMocks.resetPasswordForEmail(...args),
      getUser: (...args: unknown[]) => authMocks.getUser(...args),
    },
  }),
}))

// Import AFTER mocking
import { AuthService } from '../auth.service'

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Build a minimal raw Supabase user object */
function makeRawUser(overrides: Partial<{
  id: string
  email: string
  user_metadata: Record<string, unknown>
  created_at: string
}> = {}) {
  return {
    id: 'user-123',
    email: 'test@example.com',
    user_metadata: { plan: 'free', role: 'user' },
    created_at: '2024-01-01T00:00:00.000Z',
    ...overrides,
  }
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('AuthService', () => {
  let service: AuthService

  beforeEach(() => {
    vi.clearAllMocks()
    service = new AuthService()
  })

  // -------------------------------------------------------------------------
  // register()
  // -------------------------------------------------------------------------
  describe('register()', () => {
    it('returns a User with free plan and user role on success (Req 1.1, 1.2)', async () => {
      const rawUser = makeRawUser()
      authMocks.signUp.mockResolvedValueOnce({ data: { user: rawUser }, error: null })

      const result = await service.register('test@example.com', 'password123')

      expect(result.error).toBeNull()
      expect(result.data).not.toBeNull()
      expect(result.data!.id).toBe('user-123')
      expect(result.data!.email).toBe('test@example.com')
      expect(result.data!.userMetadata.plan).toBe('free')
      expect(result.data!.userMetadata.role).toBe('user')
    })

    it('passes free plan and user role metadata to Supabase signUp (Req 1.2)', async () => {
      const rawUser = makeRawUser()
      authMocks.signUp.mockResolvedValueOnce({ data: { user: rawUser }, error: null })

      await service.register('test@example.com', 'password123')

      expect(authMocks.signUp).toHaveBeenCalledWith({
        email: 'test@example.com',
        password: 'password123',
        options: {
          data: { plan: 'free', role: 'user' },
        },
      })
    })

    it('returns error message when Supabase returns an error (Req 1.5)', async () => {
      authMocks.signUp.mockResolvedValueOnce({
        data: { user: null },
        error: { message: 'User already registered' },
      })

      const result = await service.register('existing@example.com', 'password123')

      expect(result.data).toBeNull()
      expect(result.error).toBe('User already registered')
    })

    it('returns error when Supabase returns no user and no error', async () => {
      authMocks.signUp.mockResolvedValueOnce({ data: { user: null }, error: null })

      const result = await service.register('test@example.com', 'password123')

      expect(result.data).toBeNull()
      expect(result.error).toBe('Registration failed. Please try again.')
    })

    it('maps createdAt from raw user created_at field', async () => {
      const rawUser = makeRawUser({ created_at: '2024-06-15T10:00:00.000Z' })
      authMocks.signUp.mockResolvedValueOnce({ data: { user: rawUser }, error: null })

      const result = await service.register('test@example.com', 'password123')

      expect(result.data!.createdAt).toBe('2024-06-15T10:00:00.000Z')
    })
  })

  // -------------------------------------------------------------------------
  // login()
  // -------------------------------------------------------------------------
  describe('login()', () => {
    it('returns a User on successful login (Req 1.1, 1.3)', async () => {
      const rawUser = makeRawUser()
      authMocks.signInWithPassword.mockResolvedValueOnce({
        data: { user: rawUser },
        error: null,
      })

      const result = await service.login('test@example.com', 'password123')

      expect(result.error).toBeNull()
      expect(result.data).not.toBeNull()
      expect(result.data!.id).toBe('user-123')
      expect(result.data!.email).toBe('test@example.com')
    })

    it('returns descriptive error on invalid credentials (Req 1.5)', async () => {
      authMocks.signInWithPassword.mockResolvedValueOnce({
        data: { user: null },
        error: { message: 'Invalid login credentials' },
      })

      const result = await service.login('test@example.com', 'wrongpassword')

      expect(result.data).toBeNull()
      expect(result.error).toBe('Invalid login credentials')
    })

    it('returns error when Supabase returns no user and no error', async () => {
      authMocks.signInWithPassword.mockResolvedValueOnce({
        data: { user: null },
        error: null,
      })

      const result = await service.login('test@example.com', 'password123')

      expect(result.data).toBeNull()
      expect(result.error).toBe('Login failed. Please try again.')
    })

    it('preserves user metadata (plan and role) from Supabase response', async () => {
      const rawUser = makeRawUser({
        user_metadata: { plan: 'premium', role: 'admin' },
      })
      authMocks.signInWithPassword.mockResolvedValueOnce({
        data: { user: rawUser },
        error: null,
      })

      const result = await service.login('admin@example.com', 'adminpass')

      expect(result.data!.userMetadata.plan).toBe('premium')
      expect(result.data!.userMetadata.role).toBe('admin')
    })
  })

  // -------------------------------------------------------------------------
  // logout()
  // -------------------------------------------------------------------------
  describe('logout()', () => {
    it('calls signOut and returns no error on success (Req 1.3)', async () => {
      authMocks.signOut.mockResolvedValueOnce({ error: null })

      const result = await service.logout()

      expect(authMocks.signOut).toHaveBeenCalledOnce()
      expect(result.error).toBeNull()
    })

    it('returns error message when signOut fails', async () => {
      authMocks.signOut.mockResolvedValueOnce({
        error: { message: 'Sign out failed' },
      })

      const result = await service.logout()

      expect(result.error).toBe('Sign out failed')
    })
  })

  // -------------------------------------------------------------------------
  // resetPassword()
  // -------------------------------------------------------------------------
  describe('resetPassword()', () => {
    it('returns success (no error) for a valid email (Req 1.6)', async () => {
      authMocks.resetPasswordForEmail.mockResolvedValueOnce({ error: null })

      const result = await service.resetPassword('test@example.com')

      expect(authMocks.resetPasswordForEmail).toHaveBeenCalledWith(
        'test@example.com',
        expect.objectContaining({ redirectTo: expect.any(String) }),
      )
      expect(result.error).toBeNull()
      expect(result.data).toBeNull()
    })

    it('returns error message when Supabase returns an error', async () => {
      authMocks.resetPasswordForEmail.mockResolvedValueOnce({
        error: { message: 'Email not found' },
      })

      const result = await service.resetPassword('unknown@example.com')

      expect(result.error).toBe('Email not found')
    })
  })

  // -------------------------------------------------------------------------
  // getCurrentUser()
  // -------------------------------------------------------------------------
  describe('getCurrentUser()', () => {
    it('returns a User when authenticated (Req 1.3)', async () => {
      const rawUser = makeRawUser()
      authMocks.getUser.mockResolvedValueOnce({ data: { user: rawUser } })

      const user = await service.getCurrentUser()

      expect(user).not.toBeNull()
      expect(user!.id).toBe('user-123')
      expect(user!.email).toBe('test@example.com')
      expect(user!.userMetadata.plan).toBe('free')
      expect(user!.userMetadata.role).toBe('user')
    })

    it('returns null when not authenticated (Req 1.3)', async () => {
      authMocks.getUser.mockResolvedValueOnce({ data: { user: null } })

      const user = await service.getCurrentUser()

      expect(user).toBeNull()
    })

    it('defaults plan to "free" and role to "user" when user_metadata is empty', async () => {
      const rawUser = makeRawUser({ user_metadata: {} })
      authMocks.getUser.mockResolvedValueOnce({ data: { user: rawUser } })

      const user = await service.getCurrentUser()

      expect(user!.userMetadata.plan).toBe('free')
      expect(user!.userMetadata.role).toBe('user')
    })
  })

  // -------------------------------------------------------------------------
  // checkAdminRole()
  // -------------------------------------------------------------------------
  describe('checkAdminRole()', () => {
    it('returns true for a user with admin role (Req 16.1)', async () => {
      const rawUser = makeRawUser({ user_metadata: { plan: 'free', role: 'admin' } })
      authMocks.getUser.mockResolvedValueOnce({ data: { user: rawUser } })

      const isAdmin = await service.checkAdminRole()

      expect(isAdmin).toBe(true)
    })

    it('returns false for a regular user (Req 16.1)', async () => {
      const rawUser = makeRawUser({ user_metadata: { plan: 'free', role: 'user' } })
      authMocks.getUser.mockResolvedValueOnce({ data: { user: rawUser } })

      const isAdmin = await service.checkAdminRole()

      expect(isAdmin).toBe(false)
    })

    it('returns false when no user is signed in (Req 16.1)', async () => {
      authMocks.getUser.mockResolvedValueOnce({ data: { user: null } })

      const isAdmin = await service.checkAdminRole()

      expect(isAdmin).toBe(false)
    })
  })
})
