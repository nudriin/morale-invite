import { createClient } from '@/lib/supabase/client'
import type { User } from '@/lib/types'

/**
 * Result type for operations that can fail gracefully.
 */
export interface ServiceResult<T> {
  data: T | null
  error: string | null
}

/**
 * AuthService provides client-side authentication operations using Supabase Auth.
 * All methods use the browser Supabase client and handle errors gracefully.
 */
export class AuthService {
  private supabase = createClient()

  /**
   * Register a new user with email and password.
   * Automatically assigns Free_Plan and 'user' role via user_metadata.
   *
   * Requirement 1.1 — email/password registration
   * Requirement 1.2 — automatically assign Free_Plan on registration
   * Requirement 1.4 — email format is validated by Supabase Auth
   */
  async register(email: string, password: string): Promise<ServiceResult<User>> {
    const { data, error } = await this.supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          plan: 'free',
          role: 'user',
        },
      },
    })

    if (error) {
      return { data: null, error: error.message }
    }

    if (!data.user) {
      return { data: null, error: 'Registration failed. Please try again.' }
    }

    return {
      data: this.mapUser(data.user),
      error: null,
    }
  }

  /**
   * Sign in an existing user with email and password.
   * Supabase automatically manages the session cookie via @supabase/ssr.
   *
   * Requirement 1.1 — login support
   * Requirement 1.3 — session management (handled by Supabase SSR)
   */
  async login(email: string, password: string): Promise<ServiceResult<User>> {
    const { data, error } = await this.supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      return { data: null, error: error.message }
    }

    if (!data.user) {
      return { data: null, error: 'Login failed. Please try again.' }
    }

    return {
      data: this.mapUser(data.user),
      error: null,
    }
  }

  /**
   * Sign out the current user and clear the session.
   *
   * Requirement 1.3 — session management (logout)
   */
  async logout(): Promise<ServiceResult<void>> {
    const { error } = await this.supabase.auth.signOut()

    if (error) {
      return { data: null, error: error.message }
    }

    return { data: null, error: null }
  }

  /**
   * Send a password reset email to the given address.
   *
   * Requirement 1.6 — password reset functionality
   */
  async resetPassword(email: string): Promise<ServiceResult<void>> {
    const { error } = await this.supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${typeof window !== 'undefined' ? window.location.origin : ''}/auth/callback?next=/reset-password`,
    })

    if (error) {
      return { data: null, error: error.message }
    }

    return { data: null, error: null }
  }

  /**
   * Return the currently authenticated user, or null if not signed in.
   *
   * Requirement 1.3 — session management (current user)
   */
  async getCurrentUser(): Promise<User | null> {
    const {
      data: { user },
    } = await this.supabase.auth.getUser()

    if (!user) return null

    return this.mapUser(user)
  }

  /**
   * Check whether the current user has the 'admin' role stored in user_metadata.
   * Returns false when no user is signed in.
   *
   * Requirement 16.1 — admin-only access control
   */
  async checkAdminRole(): Promise<boolean> {
    const user = await this.getCurrentUser()

    if (!user) return false

    return user.userMetadata.role === 'admin'
  }

  // ---------------------------------------------------------------------------
  // Private helpers
  // ---------------------------------------------------------------------------

  /**
   * Map a raw Supabase Auth user object to the application's User type.
   */
  private mapUser(rawUser: {
    id: string
    email?: string
    user_metadata?: Record<string, unknown>
    created_at?: string
  }): User {
    const meta = rawUser.user_metadata ?? {}

    return {
      id: rawUser.id,
      email: rawUser.email ?? '',
      userMetadata: {
        plan: (meta.plan as 'free' | 'premium') ?? 'free',
        role: (meta.role as 'user' | 'admin') ?? 'user',
      },
      createdAt: rawUser.created_at ?? new Date().toISOString(),
    }
  }
}

/**
 * Singleton instance for use throughout the application.
 * Import this instead of instantiating AuthService directly in components.
 */
export const authService = new AuthService()
