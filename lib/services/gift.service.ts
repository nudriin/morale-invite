import { createClient } from '@/lib/supabase/client'
import type { GiftAccount } from '@/lib/types'
import type { ServiceResult } from '@/lib/services/auth.service'

// ---------------------------------------------------------------------------
// Raw DB row type
// ---------------------------------------------------------------------------

interface GiftAccountRow {
  id: string
  invitation_id: string
  bank_name: string
  bank_logo: string | null
  account_number: string
  account_name: string
  display_order: number
  created_at: string
}

// ---------------------------------------------------------------------------
// Input type for create / update
// ---------------------------------------------------------------------------

export interface GiftAccountData {
  bankName: string
  bankLogo?: string | null
  accountNumber: string
  accountName: string
  displayOrder?: number
}

// ---------------------------------------------------------------------------
// GiftService
// ---------------------------------------------------------------------------

/**
 * GiftService provides CRUD operations for wedding gift bank accounts.
 * Uses the browser Supabase client for client-side operations.
 */
export class GiftService {
  private supabase = createClient()

  // -------------------------------------------------------------------------
  // Read
  // -------------------------------------------------------------------------

  /**
   * Retrieve all gift accounts for an invitation, ordered by display_order.
   */
  async getGiftAccounts(invitationId: string): Promise<GiftAccount[]> {
    const { data, error } = await this.supabase
      .from('gift_accounts')
      .select('*')
      .eq('invitation_id', invitationId)
      .order('display_order', { ascending: true })

    if (error || !data) return []

    return (data as GiftAccountRow[]).map(this.mapRow)
  }

  // -------------------------------------------------------------------------
  // Create
  // -------------------------------------------------------------------------

  /**
   * Add a new bank account to an invitation's gift section.
   */
  async createGiftAccount(
    invitationId: string,
    data: GiftAccountData,
  ): Promise<ServiceResult<GiftAccount>> {
    const validation = this.validate(data)
    if (!validation.valid) {
      return { data: null, error: validation.error ?? 'Data tidak valid.' }
    }

    const { data: row, error } = await this.supabase
      .from('gift_accounts')
      .insert({
        invitation_id: invitationId,
        bank_name: data.bankName.trim(),
        bank_logo: data.bankLogo ?? null,
        account_number: data.accountNumber.trim(),
        account_name: data.accountName.trim(),
        display_order: data.displayOrder ?? 0,
      })
      .select()
      .single()

    if (error) return { data: null, error: error.message }

    return { data: this.mapRow(row as GiftAccountRow), error: null }
  }

  // -------------------------------------------------------------------------
  // Update
  // -------------------------------------------------------------------------

  /**
   * Update an existing gift account.
   */
  async updateGiftAccount(
    id: string,
    data: Partial<GiftAccountData>,
  ): Promise<ServiceResult<GiftAccount>> {
    const payload: Record<string, unknown> = {}

    if (data.bankName !== undefined)      payload.bank_name      = data.bankName.trim()
    if (data.bankLogo !== undefined)      payload.bank_logo      = data.bankLogo
    if (data.accountNumber !== undefined) payload.account_number = data.accountNumber.trim()
    if (data.accountName !== undefined)   payload.account_name   = data.accountName.trim()
    if (data.displayOrder !== undefined)  payload.display_order  = data.displayOrder

    const { data: rows, error } = await this.supabase
      .from('gift_accounts')
      .update(payload)
      .eq('id', id)
      .select()

    if (error) return { data: null, error: error.message }
    if (!rows || rows.length === 0) return { data: null, error: 'Rekening tidak ditemukan.' }

    return { data: this.mapRow(rows[0] as GiftAccountRow), error: null }
  }

  // -------------------------------------------------------------------------
  // Delete
  // -------------------------------------------------------------------------

  /**
   * Delete a gift account by ID.
   */
  async deleteGiftAccount(id: string): Promise<ServiceResult<void>> {
    const { error } = await this.supabase
      .from('gift_accounts')
      .delete()
      .eq('id', id)

    if (error) return { data: null, error: error.message }

    return { data: null, error: null }
  }

  // -------------------------------------------------------------------------
  // Reorder
  // -------------------------------------------------------------------------

  /**
   * Update display_order for multiple accounts at once.
   * Pass an array of { id, displayOrder } pairs.
   */
  async reorderGiftAccounts(
    updates: Array<{ id: string; displayOrder: number }>,
  ): Promise<ServiceResult<void>> {
    const promises = updates.map(({ id, displayOrder }) =>
      this.supabase
        .from('gift_accounts')
        .update({ display_order: displayOrder })
        .eq('id', id),
    )

    const results = await Promise.all(promises)
    const firstError = results.find(r => r.error)

    if (firstError?.error) {
      return { data: null, error: firstError.error.message }
    }

    return { data: null, error: null }
  }

  // -------------------------------------------------------------------------
  // Private helpers
  // -------------------------------------------------------------------------

  private validate(data: GiftAccountData): { valid: boolean; error?: string } {
    if (!data.bankName?.trim()) {
      return { valid: false, error: 'Nama bank wajib diisi.' }
    }
    if (!data.accountNumber?.trim()) {
      return { valid: false, error: 'Nomor rekening wajib diisi.' }
    }
    if (!data.accountName?.trim()) {
      return { valid: false, error: 'Nama pemilik rekening wajib diisi.' }
    }
    return { valid: true }
  }

  private mapRow(row: GiftAccountRow): GiftAccount {
    return {
      id: row.id,
      invitationId: row.invitation_id,
      bankName: row.bank_name,
      bankLogo: row.bank_logo,
      accountNumber: row.account_number,
      accountName: row.account_name,
      displayOrder: row.display_order,
      createdAt: row.created_at,
    }
  }
}

// ---------------------------------------------------------------------------
// Singleton export
// ---------------------------------------------------------------------------

export const giftService = new GiftService()
