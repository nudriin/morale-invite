/**
 * Tests for CoupleInfoForm component
 * Focus: Auto-save functionality (Task 17)
 * 
 * Requirements Coverage:
 * - 18.1: Save changes to database when user clicks save button
 * - 18.2: Validate all form inputs before saving
 * - 18.3: Display error messages on validation failure
 * - 18.4: Display visual feedback during save operation
 * - 18.5: Display success message after successful save
 * - 20.5: Display error message and retain unsaved changes on failure
 * - 20.6: Auto-save functionality every 30 seconds for text inputs
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor, fireEvent } from '@testing-library/react'
import '@testing-library/jest-dom'
import CoupleInfoForm from './CoupleInfoForm'
import type { Invitation } from '@/lib/types'

// Mock the services
vi.mock('@/lib/services/invitation.service', () => ({
  invitationService: {
    updateInvitation: vi.fn(),
  },
}))

vi.mock('@/lib/services/storage.service', () => ({
  storageService: {
    validateImage: vi.fn(),
    uploadImage: vi.fn(),
  },
  BUCKETS: {
    COUPLE_PHOTOS: 'couple-photos',
  },
}))

// Mock Next.js Image component
vi.mock('next/image', () => ({
  default: vi.fn((props) => null),
}))

const mockInvitation: Invitation = {
  id: 'test-invitation-id',
  userId: 'test-user-id',
  slug: 'test-slug',
  title: 'Test Wedding',
  themeId: null,
  isPublished: false,
  mempelai1Name: 'John Doe',
  mempelai2Name: 'Jane Smith',
  subtitle: 'Test Subtitle',
  couplePhotoUrl: null,
  socialMedia: {
    instagram: 'https://instagram.com/test',
    tiktok: '',
    facebook: '',
    x: '',
    youtube: '',
  },
  settings: {
    language: 'id',
    headingFont: 'Playfair Display',
    contentFont: 'Inter',
    fontSize: 'medium',
    coverImageUrl: '',
    openingMessage: '',
    closingMessage: '',
    whatsappTemplate: '',
  },
  musicConfig: {
    source: 'library',
    libraryTrackId: null,
    youtubeVideoId: null,
  },
  commentsEnabled: true,
  commentsPublic: true,
  createdAt: '2024-01-01T00:00:00Z',
  updatedAt: '2024-01-01T00:00:00Z',
}

describe('CoupleInfoForm - Auto-save Functionality', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.runOnlyPendingTimers()
    vi.useRealTimers()
  })

  describe('Requirement 20.6: Auto-save every 30 seconds', () => {
    it('should trigger auto-save 30 seconds after form becomes dirty', async () => {
      const { invitationService } = await import('@/lib/services/invitation.service')
      const mockUpdate = vi.mocked(invitationService.updateInvitation)
      mockUpdate.mockResolvedValue({ data: mockInvitation, error: null })

      render(<CoupleInfoForm invitation={mockInvitation} />)

      // Change a text field to make form dirty
      const input = screen.getByLabelText(/Nama Mempelai 1/i)
      fireEvent.change(input, { target: { value: 'John Updated' } })

      // Fast-forward time by 29 seconds - should not save yet
      vi.advanceTimersByTime(29000)
      expect(mockUpdate).not.toHaveBeenCalled()

      // Fast-forward by 1 more second (total 30 seconds) - should trigger auto-save
      vi.advanceTimersByTime(1000)

      await waitFor(() => {
        expect(mockUpdate).toHaveBeenCalledWith(
          'test-invitation-id',
          expect.objectContaining({
            mempelai1Name: 'John Updated',
            mempelai2Name: 'Jane Smith',
          })
        )
      })
    })

    it('should not trigger auto-save if form is not dirty', async () => {
      const { invitationService } = await import('@/lib/services/invitation.service')
      const mockUpdate = vi.mocked(invitationService.updateInvitation)

      render(<CoupleInfoForm invitation={mockInvitation} />)

      // Fast-forward time by 30 seconds without making changes
      vi.advanceTimersByTime(30000)

      await waitFor(() => {
        expect(mockUpdate).not.toHaveBeenCalled()
      })
    })

    it('should reset auto-save timer when form changes again', async () => {
      const { invitationService } = await import('@/lib/services/invitation.service')
      const mockUpdate = vi.mocked(invitationService.updateInvitation)
      mockUpdate.mockResolvedValue({ data: mockInvitation, error: null })

      render(<CoupleInfoForm invitation={mockInvitation} />)

      const input = screen.getByLabelText(/Nama Mempelai 1/i)
      
      // First change
      fireEvent.change(input, { target: { value: 'John Updated' } })
      vi.advanceTimersByTime(20000) // 20 seconds

      // Second change - should reset timer
      fireEvent.change(input, { target: { value: 'John Updated Again' } })
      vi.advanceTimersByTime(20000) // Another 20 seconds (total 40 from first change)

      // Should not have saved yet because timer was reset
      expect(mockUpdate).not.toHaveBeenCalled()

      // Advance 10 more seconds (30 from second change)
      vi.advanceTimersByTime(10000)

      await waitFor(() => {
        expect(mockUpdate).toHaveBeenCalledTimes(1)
      })
    })
  })

  describe('Requirement 18.4: Visual feedback during save operation', () => {
    it('should display "Menyimpan otomatis..." during auto-save', async () => {
      const { invitationService } = await import('@/lib/services/invitation.service')
      const mockUpdate = vi.mocked(invitationService.updateInvitation)
      
      // Make the update hang so we can see the loading state
      mockUpdate.mockImplementation(() => new Promise(() => {}))

      render(<CoupleInfoForm invitation={mockInvitation} />)

      const input = screen.getByLabelText(/Nama Mempelai 1/i)
      fireEvent.change(input, { target: { value: 'John Updated' } })

      vi.advanceTimersByTime(30000)

      await waitFor(() => {
        expect(screen.getByText(/Menyimpan otomatis\.\.\./i)).toBeInTheDocument()
      })
    })

    it('should display "Tersimpan otomatis" after successful auto-save', async () => {
      const { invitationService } = await import('@/lib/services/invitation.service')
      const mockUpdate = vi.mocked(invitationService.updateInvitation)
      mockUpdate.mockResolvedValue({ data: mockInvitation, error: null })

      render(<CoupleInfoForm invitation={mockInvitation} />)

      const input = screen.getByLabelText(/Nama Mempelai 1/i)
      fireEvent.change(input, { target: { value: 'John Updated' } })

      vi.advanceTimersByTime(30000)

      await waitFor(() => {
        expect(screen.getByText(/Tersimpan otomatis/i)).toBeInTheDocument()
      })
    })

    it('should display spinner during manual save', async () => {
      const { invitationService } = await import('@/lib/services/invitation.service')
      const mockUpdate = vi.mocked(invitationService.updateInvitation)
      
      // Make the update hang
      mockUpdate.mockImplementation(() => new Promise(() => {}))

      render(<CoupleInfoForm invitation={mockInvitation} />)

      const input = screen.getByLabelText(/Nama Mempelai 1/i)
      fireEvent.change(input, { target: { value: 'John Updated' } })

      const saveButton = screen.getByRole('button', { name: /Simpan/i })
      fireEvent.click(saveButton)

      await waitFor(() => {
        expect(screen.getByText(/Menyimpan\.\.\./i)).toBeInTheDocument()
      })
    })
  })

  describe('Requirement 18.5 & 20.5: Success and error messages', () => {
    it('should display success message after successful manual save', async () => {
      const { invitationService } = await import('@/lib/services/invitation.service')
      const mockUpdate = vi.mocked(invitationService.updateInvitation)
      mockUpdate.mockResolvedValue({ data: mockInvitation, error: null })

      render(<CoupleInfoForm invitation={mockInvitation} />)

      const input = screen.getByLabelText(/Nama Mempelai 1/i)
      fireEvent.change(input, { target: { value: 'John Updated' } })

      const saveButton = screen.getByRole('button', { name: /Simpan/i })
      fireEvent.click(saveButton)

      await waitFor(() => {
        expect(screen.getByText(/Informasi pasangan berhasil disimpan/i)).toBeInTheDocument()
      })
    })

    it('should display error message when auto-save fails', async () => {
      const { invitationService } = await import('@/lib/services/invitation.service')
      const mockUpdate = vi.mocked(invitationService.updateInvitation)
      mockUpdate.mockResolvedValue({ 
        data: null, 
        error: 'Network error occurred' 
      })

      render(<CoupleInfoForm invitation={mockInvitation} />)

      const input = screen.getByLabelText(/Nama Mempelai 1/i)
      fireEvent.change(input, { target: { value: 'John Updated' } })

      vi.advanceTimersByTime(30000)

      await waitFor(() => {
        expect(screen.getByText(/Penyimpanan otomatis gagal/i)).toBeInTheDocument()
        expect(screen.getByText(/Network error occurred/i)).toBeInTheDocument()
      })
    })

    it('should display error message when manual save fails', async () => {
      const { invitationService } = await import('@/lib/services/invitation.service')
      const mockUpdate = vi.mocked(invitationService.updateInvitation)
      mockUpdate.mockResolvedValue({ 
        data: null, 
        error: 'Database connection failed' 
      })

      render(<CoupleInfoForm invitation={mockInvitation} />)

      const input = screen.getByLabelText(/Nama Mempelai 1/i)
      fireEvent.change(input, { target: { value: 'John Updated' } })

      const saveButton = screen.getByRole('button', { name: /Simpan/i })
      fireEvent.click(saveButton)

      await waitFor(() => {
        expect(screen.getByText(/Database connection failed/i)).toBeInTheDocument()
      })
    })

    it('should retain unsaved changes in form when save fails', async () => {
      const { invitationService } = await import('@/lib/services/invitation.service')
      const mockUpdate = vi.mocked(invitationService.updateInvitation)
      mockUpdate.mockResolvedValue({ 
        data: null, 
        error: 'Save failed' 
      })

      render(<CoupleInfoForm invitation={mockInvitation} />)

      const input = screen.getByLabelText(/Nama Mempelai 1/i) as HTMLInputElement
      fireEvent.change(input, { target: { value: 'John Updated' } })

      const saveButton = screen.getByRole('button', { name: /Simpan/i })
      fireEvent.click(saveButton)

      await waitFor(() => {
        expect(screen.getByText(/Save failed/i)).toBeInTheDocument()
      })

      // Verify the input still has the unsaved value
      expect(input.value).toBe('John Updated')
    })
  })

  describe('Requirement 18.1 & 18.2: Manual save with validation', () => {
    it('should save changes when user clicks save button', async () => {
      const { invitationService } = await import('@/lib/services/invitation.service')
      const mockUpdate = vi.mocked(invitationService.updateInvitation)
      mockUpdate.mockResolvedValue({ data: mockInvitation, error: null })

      render(<CoupleInfoForm invitation={mockInvitation} />)

      const input1 = screen.getByLabelText(/Nama Mempelai 1/i)
      const input2 = screen.getByLabelText(/Nama Mempelai 2/i)
      
      fireEvent.change(input1, { target: { value: 'John Updated' } })
      fireEvent.change(input2, { target: { value: 'Jane Updated' } })

      const saveButton = screen.getByRole('button', { name: /Simpan/i })
      fireEvent.click(saveButton)

      await waitFor(() => {
        expect(mockUpdate).toHaveBeenCalledWith(
          'test-invitation-id',
          expect.objectContaining({
            mempelai1Name: 'John Updated',
            mempelai2Name: 'Jane Updated',
          })
        )
      })
    })

    it('should validate required fields before saving', async () => {
      render(<CoupleInfoForm invitation={mockInvitation} />)

      const input1 = screen.getByLabelText(/Nama Mempelai 1/i)
      
      // Clear required field
      fireEvent.change(input1, { target: { value: '' } })

      const saveButton = screen.getByRole('button', { name: /Simpan/i })
      fireEvent.click(saveButton)

      await waitFor(() => {
        expect(screen.getByText(/Nama Mempelai 1 wajib diisi/i)).toBeInTheDocument()
      })
    })

    it('should disable save button when form is not dirty', () => {
      render(<CoupleInfoForm invitation={mockInvitation} />)

      const saveButton = screen.getByRole('button', { name: /Simpan/i })
      expect(saveButton).toBeDisabled()
    })

    it('should enable save button when form becomes dirty', () => {
      render(<CoupleInfoForm invitation={mockInvitation} />)

      const input = screen.getByLabelText(/Nama Mempelai 1/i)
      fireEvent.change(input, { target: { value: 'John Updated' } })

      const saveButton = screen.getByRole('button', { name: /Simpan/i })
      expect(saveButton).not.toBeDisabled()
    })
  })

  describe('Auto-save does not include photo uploads', () => {
    it('should not auto-save photo changes', async () => {
      const { invitationService } = await import('@/lib/services/invitation.service')
      const { storageService } = await import('@/lib/services/storage.service')
      const mockUpdate = vi.mocked(invitationService.updateInvitation)
      const mockValidate = vi.mocked(storageService.validateImage)
      
      mockValidate.mockReturnValue({ valid: true })

      render(<CoupleInfoForm invitation={mockInvitation} />)

      // Select a photo file
      const fileInput = screen.getByLabelText(/Pilih foto pasangan/i)
      const file = new File(['photo'], 'test.jpg', { type: 'image/jpeg' })
      fireEvent.change(fileInput, { target: { files: [file] } })

      // Wait for auto-save timer
      vi.advanceTimersByTime(30000)

      await waitFor(() => {
        // Should not have called update because photo changes require manual save
        expect(mockUpdate).not.toHaveBeenCalled()
      })
    })

    it('should only save photo on manual save', async () => {
      const { invitationService } = await import('@/lib/services/invitation.service')
      const { storageService } = await import('@/lib/services/storage.service')
      const mockUpdate = vi.mocked(invitationService.updateInvitation)
      const mockValidate = vi.mocked(storageService.validateImage)
      const mockUpload = vi.mocked(storageService.uploadImage)
      
      mockValidate.mockReturnValue({ valid: true })
      mockUpload.mockResolvedValue({ 
        data: 'https://example.com/photo.jpg', 
        error: null 
      })
      mockUpdate.mockResolvedValue({ data: mockInvitation, error: null })

      render(<CoupleInfoForm invitation={mockInvitation} />)

      // Select a photo file
      const fileInput = screen.getByLabelText(/Pilih foto pasangan/i)
      const file = new File(['photo'], 'test.jpg', { type: 'image/jpeg' })
      fireEvent.change(fileInput, { target: { files: [file] } })

      // Click save button
      const saveButton = screen.getByRole('button', { name: /Simpan/i })
      fireEvent.click(saveButton)

      await waitFor(() => {
        expect(mockUpload).toHaveBeenCalled()
        expect(mockUpdate).toHaveBeenCalledWith(
          'test-invitation-id',
          expect.objectContaining({
            couplePhotoUrl: 'https://example.com/photo.jpg',
          })
        )
      })
    })
  })

  describe('Auto-save status indicator cleanup', () => {
    it('should clear "saved" status after 3 seconds', async () => {
      const { invitationService } = await import('@/lib/services/invitation.service')
      const mockUpdate = vi.mocked(invitationService.updateInvitation)
      mockUpdate.mockResolvedValue({ data: mockInvitation, error: null })

      render(<CoupleInfoForm invitation={mockInvitation} />)

      const input = screen.getByLabelText(/Nama Mempelai 1/i)
      fireEvent.change(input, { target: { value: 'John Updated' } })

      vi.advanceTimersByTime(30000)

      await waitFor(() => {
        expect(screen.getByText(/Tersimpan otomatis/i)).toBeInTheDocument()
      })

      // Fast-forward 3 seconds
      vi.advanceTimersByTime(3000)

      await waitFor(() => {
        expect(screen.queryByText(/Tersimpan otomatis/i)).not.toBeInTheDocument()
      })
    })

    it('should clear error message after 5 seconds', async () => {
      const { invitationService } = await import('@/lib/services/invitation.service')
      const mockUpdate = vi.mocked(invitationService.updateInvitation)
      mockUpdate.mockResolvedValue({ 
        data: null, 
        error: 'Test error' 
      })

      render(<CoupleInfoForm invitation={mockInvitation} />)

      const input = screen.getByLabelText(/Nama Mempelai 1/i)
      fireEvent.change(input, { target: { value: 'John Updated' } })

      vi.advanceTimersByTime(30000)

      await waitFor(() => {
        expect(screen.getByText(/Test error/i)).toBeInTheDocument()
      })

      // Fast-forward 5 seconds
      vi.advanceTimersByTime(5000)

      await waitFor(() => {
        expect(screen.queryByText(/Test error/i)).not.toBeInTheDocument()
      })
    })
  })
})
