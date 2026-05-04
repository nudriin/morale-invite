/**
 * Tests for CoupleInfoForm component
 * Focus: Form validation, photo upload, social media URLs, and auto-save (Tasks 17 & 18)
 * 
 * Requirements Coverage:
 * - 3.1: Couple name input fields (mempelai1Name, mempelai2Name)
 * - 3.2: Required field validation for couple names
 * - 3.3: Photo upload functionality
 * - 3.4: Photo validation (type and size)
 * - 3.5: Photo preview display
 * - 3.6: Social media URL input fields
 * - 3.7: Social media URL format validation
 * - 18.1: Save changes to database when user clicks save button
 * - 18.2: Validate all form inputs before saving
 * - 18.3: Display error messages on validation failure
 * - 18.4: Display visual feedback during save operation
 * - 18.5: Display success message after successful save
 * - 19.1: Accept only JPEG, PNG, WebP image types
 * - 19.2: Enforce 2MB maximum file size
 * - 19.3: Display error for invalid file types
 * - 19.4: Display error for oversized files
 * - 20.5: Display error message and retain unsaved changes on failure
 * - 20.6: Auto-save functionality every 30 seconds for text inputs
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor, fireEvent, act } from '@testing-library/react'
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
  default: vi.fn((props) => {
    // eslint-disable-next-line jsx-a11y/alt-text, @next/next/no-img-element
    return <img {...props} />
  }),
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
      act(() => {
        vi.advanceTimersByTime(29000)
      })
      expect(mockUpdate).not.toHaveBeenCalled()

      // Fast-forward by 1 more second (total 30 seconds) - should trigger auto-save
      await act(async () => {
        vi.advanceTimersByTime(1000)
        // Allow promises to resolve
        await Promise.resolve()
      })

      expect(mockUpdate).toHaveBeenCalledWith(
        'test-invitation-id',
        expect.objectContaining({
          mempelai1Name: 'John Updated',
          mempelai2Name: 'Jane Smith',
        })
      )
    })

    it('should not trigger auto-save if form is not dirty', async () => {
      const { invitationService } = await import('@/lib/services/invitation.service')
      const mockUpdate = vi.mocked(invitationService.updateInvitation)

      render(<CoupleInfoForm invitation={mockInvitation} />)

      // Fast-forward time by 30 seconds without making changes
      await act(async () => {
        vi.advanceTimersByTime(30000)
        await Promise.resolve()
      })

      expect(mockUpdate).not.toHaveBeenCalled()
    })

    it('should reset auto-save timer when form changes again', async () => {
      const { invitationService } = await import('@/lib/services/invitation.service')
      const mockUpdate = vi.mocked(invitationService.updateInvitation)
      mockUpdate.mockResolvedValue({ data: mockInvitation, error: null })

      render(<CoupleInfoForm invitation={mockInvitation} />)

      const input = screen.getByLabelText(/Nama Mempelai 1/i)
      
      // First change
      fireEvent.change(input, { target: { value: 'John Updated' } })
      act(() => {
        vi.advanceTimersByTime(20000) // 20 seconds
      })

      // Second change - should reset timer
      fireEvent.change(input, { target: { value: 'John Updated Again' } })
      act(() => {
        vi.advanceTimersByTime(20000) // Another 20 seconds (total 40 from first change)
      })

      // Should not have saved yet because timer was reset
      expect(mockUpdate).not.toHaveBeenCalled()

      // Advance 10 more seconds (30 from second change)
      await act(async () => {
        vi.advanceTimersByTime(10000)
        await Promise.resolve()
      })

      expect(mockUpdate).toHaveBeenCalledTimes(1)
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

      await act(async () => {
        vi.advanceTimersByTime(30000)
        await Promise.resolve()
      })

      expect(screen.getByText(/Menyimpan otomatis\.\.\./i)).toBeInTheDocument()
    })

    it('should display "Tersimpan otomatis" after successful auto-save', async () => {
      const { invitationService } = await import('@/lib/services/invitation.service')
      const mockUpdate = vi.mocked(invitationService.updateInvitation)
      mockUpdate.mockResolvedValue({ data: mockInvitation, error: null })

      render(<CoupleInfoForm invitation={mockInvitation} />)

      const input = screen.getByLabelText(/Nama Mempelai 1/i)
      fireEvent.change(input, { target: { value: 'John Updated' } })

      await act(async () => {
        vi.advanceTimersByTime(30000)
        await vi.runAllTimersAsync()
      })

      expect(screen.getByText(/Tersimpan otomatis/i)).toBeInTheDocument()
    }, 10000)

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

      await act(async () => {
        vi.advanceTimersByTime(30000)
        await Promise.resolve()
      })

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
      await act(async () => {
        vi.advanceTimersByTime(30000)
        await Promise.resolve()
      })

      // Should not have called update because photo changes require manual save
      expect(mockUpdate).not.toHaveBeenCalled()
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

      await act(async () => {
        vi.advanceTimersByTime(30000)
        await Promise.resolve()
      })

      await waitFor(() => {
        expect(screen.getByText(/Tersimpan otomatis/i)).toBeInTheDocument()
      })

      // Fast-forward 3 seconds
      await act(async () => {
        vi.advanceTimersByTime(3000)
      })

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

      await act(async () => {
        vi.advanceTimersByTime(30000)
        await Promise.resolve()
      })

      await waitFor(() => {
        expect(screen.getByText(/Test error/i)).toBeInTheDocument()
      })

      // Fast-forward 5 seconds
      await act(async () => {
        vi.advanceTimersByTime(5000)
      })

      await waitFor(() => {
        expect(screen.queryByText(/Test error/i)).not.toBeInTheDocument()
      })
    })
  })
})

describe('CoupleInfoForm - Form Validation (Task 18)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('Requirement 3.1 & 3.2: Required field validation', () => {
    it('should display error when mempelai1Name is empty', async () => {
      render(<CoupleInfoForm invitation={mockInvitation} />)

      const input = screen.getByLabelText(/Nama Mempelai 1/i)
      fireEvent.change(input, { target: { value: '' } })

      const saveButton = screen.getByRole('button', { name: /Simpan/i })
      fireEvent.click(saveButton)

      await waitFor(() => {
        expect(screen.getByText(/Nama Mempelai 1 wajib diisi/i)).toBeInTheDocument()
      })
    })

    it('should display error when mempelai2Name is empty', async () => {
      render(<CoupleInfoForm invitation={mockInvitation} />)

      const input = screen.getByLabelText(/Nama Mempelai 2/i)
      fireEvent.change(input, { target: { value: '' } })

      const saveButton = screen.getByRole('button', { name: /Simpan/i })
      fireEvent.click(saveButton)

      await waitFor(() => {
        expect(screen.getByText(/Nama Mempelai 2 wajib diisi/i)).toBeInTheDocument()
      })
    })

    it('should accept valid couple names', async () => {
      const { invitationService } = await import('@/lib/services/invitation.service')
      const mockUpdate = vi.mocked(invitationService.updateInvitation)
      mockUpdate.mockResolvedValue({ data: mockInvitation, error: null })

      render(<CoupleInfoForm invitation={mockInvitation} />)

      const input1 = screen.getByLabelText(/Nama Mempelai 1/i)
      const input2 = screen.getByLabelText(/Nama Mempelai 2/i)
      
      fireEvent.change(input1, { target: { value: 'Budi Santoso' } })
      fireEvent.change(input2, { target: { value: 'Ani Rahayu' } })

      const saveButton = screen.getByRole('button', { name: /Simpan/i })
      fireEvent.click(saveButton)

      await waitFor(() => {
        expect(mockUpdate).toHaveBeenCalledWith(
          'test-invitation-id',
          expect.objectContaining({
            mempelai1Name: 'Budi Santoso',
            mempelai2Name: 'Ani Rahayu',
          })
        )
      })
    })

    it('should allow subtitle to be optional', async () => {
      const { invitationService } = await import('@/lib/services/invitation.service')
      const mockUpdate = vi.mocked(invitationService.updateInvitation)
      mockUpdate.mockResolvedValue({ data: mockInvitation, error: null })

      render(<CoupleInfoForm invitation={mockInvitation} />)

      const input1 = screen.getByLabelText(/Nama Mempelai 1/i)
      fireEvent.change(input1, { target: { value: 'Updated Name' } })

      const subtitleInput = screen.getByLabelText(/Subtitle/i)
      fireEvent.change(subtitleInput, { target: { value: '' } })

      const saveButton = screen.getByRole('button', { name: /Simpan/i })
      fireEvent.click(saveButton)

      await waitFor(() => {
        expect(mockUpdate).toHaveBeenCalledWith(
          'test-invitation-id',
          expect.objectContaining({
            subtitle: null,
          })
        )
      })
    })

    it('should trim whitespace from required fields', async () => {
      const { invitationService } = await import('@/lib/services/invitation.service')
      const mockUpdate = vi.mocked(invitationService.updateInvitation)
      mockUpdate.mockResolvedValue({ data: mockInvitation, error: null })

      render(<CoupleInfoForm invitation={mockInvitation} />)

      const input1 = screen.getByLabelText(/Nama Mempelai 1/i)
      fireEvent.change(input1, { target: { value: '  Budi Santoso  ' } })

      const saveButton = screen.getByRole('button', { name: /Simpan/i })
      fireEvent.click(saveButton)

      await waitFor(() => {
        expect(mockUpdate).toHaveBeenCalledWith(
          'test-invitation-id',
          expect.objectContaining({
            mempelai1Name: 'Budi Santoso',
          })
        )
      })
    })
  })

  describe('Requirement 3.3, 3.4, 3.5: Photo upload validation', () => {
    it('should accept valid JPEG image (Req 19.1)', async () => {
      const { storageService } = await import('@/lib/services/storage.service')
      const mockValidate = vi.mocked(storageService.validateImage)
      mockValidate.mockReturnValue({ valid: true })

      render(<CoupleInfoForm invitation={mockInvitation} />)

      const fileInput = screen.getByLabelText(/Pilih foto pasangan/i)
      const file = new File(['photo'], 'couple.jpg', { type: 'image/jpeg' })
      
      fireEvent.change(fileInput, { target: { files: [file] } })

      await waitFor(() => {
        expect(mockValidate).toHaveBeenCalledWith(file)
        expect(screen.getByText(/couple\.jpg/i)).toBeInTheDocument()
      })
    })

    it('should accept valid PNG image (Req 19.1)', async () => {
      const { storageService } = await import('@/lib/services/storage.service')
      const mockValidate = vi.mocked(storageService.validateImage)
      mockValidate.mockReturnValue({ valid: true })

      render(<CoupleInfoForm invitation={mockInvitation} />)

      const fileInput = screen.getByLabelText(/Pilih foto pasangan/i)
      const file = new File(['photo'], 'couple.png', { type: 'image/png' })
      
      fireEvent.change(fileInput, { target: { files: [file] } })

      await waitFor(() => {
        expect(mockValidate).toHaveBeenCalledWith(file)
        expect(screen.getByText(/couple\.png/i)).toBeInTheDocument()
      })
    })

    it('should accept valid WebP image (Req 19.1)', async () => {
      const { storageService } = await import('@/lib/services/storage.service')
      const mockValidate = vi.mocked(storageService.validateImage)
      mockValidate.mockReturnValue({ valid: true })

      render(<CoupleInfoForm invitation={mockInvitation} />)

      const fileInput = screen.getByLabelText(/Pilih foto pasangan/i)
      const file = new File(['photo'], 'couple.webp', { type: 'image/webp' })
      
      fireEvent.change(fileInput, { target: { files: [file] } })

      await waitFor(() => {
        expect(mockValidate).toHaveBeenCalledWith(file)
        expect(screen.getByText(/couple\.webp/i)).toBeInTheDocument()
      })
    })

    it('should reject invalid file type (Req 19.1, 19.3)', async () => {
      const { storageService } = await import('@/lib/services/storage.service')
      const mockValidate = vi.mocked(storageService.validateImage)
      mockValidate.mockReturnValue({ 
        valid: false, 
        error: 'Invalid file type "image/gif". Only JPEG, PNG, and WebP images are accepted.' 
      })

      render(<CoupleInfoForm invitation={mockInvitation} />)

      const fileInput = screen.getByLabelText(/Pilih foto pasangan/i)
      const file = new File(['photo'], 'couple.gif', { type: 'image/gif' })
      
      fireEvent.change(fileInput, { target: { files: [file] } })

      await waitFor(() => {
        expect(screen.getByText(/Invalid file type "image\/gif"/i)).toBeInTheDocument()
      })
    })

    it('should reject file exceeding 2MB size limit (Req 19.2, 19.4)', async () => {
      const { storageService } = await import('@/lib/services/storage.service')
      const mockValidate = vi.mocked(storageService.validateImage)
      mockValidate.mockReturnValue({ 
        valid: false, 
        error: 'File size 3.50 MB exceeds the 2 MB limit.' 
      })

      render(<CoupleInfoForm invitation={mockInvitation} />)

      const fileInput = screen.getByLabelText(/Pilih foto pasangan/i)
      // Create a file larger than 2MB
      const largeFile = new File([new ArrayBuffer(3.5 * 1024 * 1024)], 'large.jpg', { type: 'image/jpeg' })
      
      fireEvent.change(fileInput, { target: { files: [largeFile] } })

      await waitFor(() => {
        expect(screen.getByText(/exceeds the 2 MB limit/i)).toBeInTheDocument()
      })
    })

    it('should display photo preview after valid upload (Req 3.5)', async () => {
      const { storageService } = await import('@/lib/services/storage.service')
      const mockValidate = vi.mocked(storageService.validateImage)
      mockValidate.mockReturnValue({ valid: true })

      // Mock URL.createObjectURL
      global.URL.createObjectURL = vi.fn(() => 'blob:http://localhost/test-preview')

      render(<CoupleInfoForm invitation={mockInvitation} />)

      const fileInput = screen.getByLabelText(/Pilih foto pasangan/i)
      const file = new File(['photo'], 'couple.jpg', { type: 'image/jpeg' })
      
      fireEvent.change(fileInput, { target: { files: [file] } })

      await waitFor(() => {
        const previewImage = screen.getByAltText(/Foto pasangan/i)
        expect(previewImage).toBeInTheDocument()
        expect(previewImage).toHaveAttribute('src', expect.stringContaining('blob:'))
      })
    })

    it('should upload photo on manual save', async () => {
      const { invitationService } = await import('@/lib/services/invitation.service')
      const { storageService } = await import('@/lib/services/storage.service')
      const mockUpdate = vi.mocked(invitationService.updateInvitation)
      const mockValidate = vi.mocked(storageService.validateImage)
      const mockUpload = vi.mocked(storageService.uploadImage)
      
      mockValidate.mockReturnValue({ valid: true })
      mockUpload.mockResolvedValue({ 
        data: 'https://example.com/couple-photo.jpg', 
        error: null 
      })
      mockUpdate.mockResolvedValue({ data: mockInvitation, error: null })

      render(<CoupleInfoForm invitation={mockInvitation} />)

      const fileInput = screen.getByLabelText(/Pilih foto pasangan/i)
      const file = new File(['photo'], 'couple.jpg', { type: 'image/jpeg' })
      fireEvent.change(fileInput, { target: { files: [file] } })

      const saveButton = screen.getByRole('button', { name: /Simpan/i })
      fireEvent.click(saveButton)

      await waitFor(() => {
        expect(mockUpload).toHaveBeenCalledWith(
          file,
          'couple-photos',
          'test-user-id',
          'test-invitation-id'
        )
        expect(mockUpdate).toHaveBeenCalledWith(
          'test-invitation-id',
          expect.objectContaining({
            couplePhotoUrl: 'https://example.com/couple-photo.jpg',
          })
        )
      })
    })

    it('should display error when photo upload fails', async () => {
      const { storageService } = await import('@/lib/services/storage.service')
      const mockValidate = vi.mocked(storageService.validateImage)
      const mockUpload = vi.mocked(storageService.uploadImage)
      
      mockValidate.mockReturnValue({ valid: true })
      mockUpload.mockResolvedValue({ 
        data: null, 
        error: 'Upload failed: network error' 
      })

      render(<CoupleInfoForm invitation={mockInvitation} />)

      const fileInput = screen.getByLabelText(/Pilih foto pasangan/i)
      const file = new File(['photo'], 'couple.jpg', { type: 'image/jpeg' })
      fireEvent.change(fileInput, { target: { files: [file] } })

      const saveButton = screen.getByRole('button', { name: /Simpan/i })
      fireEvent.click(saveButton)

      await waitFor(() => {
        expect(screen.getByText(/Gagal mengunggah foto/i)).toBeInTheDocument()
        expect(screen.getByText(/network error/i)).toBeInTheDocument()
      })
    })

    it('should show existing photo preview when invitation has photo', () => {
      const invitationWithPhoto = {
        ...mockInvitation,
        couplePhotoUrl: 'https://example.com/existing-photo.jpg',
      }

      render(<CoupleInfoForm invitation={invitationWithPhoto} />)

      const previewImage = screen.getByAltText(/Foto pasangan/i)
      expect(previewImage).toBeInTheDocument()
      expect(previewImage).toHaveAttribute('src', expect.stringContaining('existing-photo.jpg'))
    })

    it('should show placeholder when no photo is uploaded', () => {
      render(<CoupleInfoForm invitation={mockInvitation} />)

      expect(screen.getByText(/Belum ada foto/i)).toBeInTheDocument()
    })
  })

  describe('Requirement 3.6 & 3.7: Social media URL validation', () => {
    it('should accept valid Instagram URL', async () => {
      const { invitationService } = await import('@/lib/services/invitation.service')
      const mockUpdate = vi.mocked(invitationService.updateInvitation)
      mockUpdate.mockResolvedValue({ data: mockInvitation, error: null })

      render(<CoupleInfoForm invitation={mockInvitation} />)

      const input = screen.getByLabelText(/Instagram/i)
      fireEvent.change(input, { target: { value: 'https://instagram.com/username' } })

      // Trigger form change to make it dirty
      const nameInput = screen.getByLabelText(/Nama Mempelai 1/i)
      fireEvent.change(nameInput, { target: { value: 'Updated' } })

      const saveButton = screen.getByRole('button', { name: /Simpan/i })
      fireEvent.click(saveButton)

      await waitFor(() => {
        expect(mockUpdate).toHaveBeenCalledWith(
          'test-invitation-id',
          expect.objectContaining({
            socialMedia: expect.objectContaining({
              instagram: 'https://instagram.com/username',
            }),
          })
        )
      })
    })

    it('should accept valid TikTok URL', async () => {
      const { invitationService } = await import('@/lib/services/invitation.service')
      const mockUpdate = vi.mocked(invitationService.updateInvitation)
      mockUpdate.mockResolvedValue({ data: mockInvitation, error: null })

      render(<CoupleInfoForm invitation={mockInvitation} />)

      const input = screen.getByLabelText(/TikTok/i)
      fireEvent.change(input, { target: { value: 'https://tiktok.com/@username' } })

      const nameInput = screen.getByLabelText(/Nama Mempelai 1/i)
      fireEvent.change(nameInput, { target: { value: 'Updated' } })

      const saveButton = screen.getByRole('button', { name: /Simpan/i })
      fireEvent.click(saveButton)

      await waitFor(() => {
        expect(mockUpdate).toHaveBeenCalledWith(
          'test-invitation-id',
          expect.objectContaining({
            socialMedia: expect.objectContaining({
              tiktok: 'https://tiktok.com/@username',
            }),
          })
        )
      })
    })

    it('should accept valid Facebook URL', async () => {
      const { invitationService } = await import('@/lib/services/invitation.service')
      const mockUpdate = vi.mocked(invitationService.updateInvitation)
      mockUpdate.mockResolvedValue({ data: mockInvitation, error: null })

      render(<CoupleInfoForm invitation={mockInvitation} />)

      const input = screen.getByLabelText(/Facebook/i)
      fireEvent.change(input, { target: { value: 'https://facebook.com/username' } })

      const nameInput = screen.getByLabelText(/Nama Mempelai 1/i)
      fireEvent.change(nameInput, { target: { value: 'Updated' } })

      const saveButton = screen.getByRole('button', { name: /Simpan/i })
      fireEvent.click(saveButton)

      await waitFor(() => {
        expect(mockUpdate).toHaveBeenCalledWith(
          'test-invitation-id',
          expect.objectContaining({
            socialMedia: expect.objectContaining({
              facebook: 'https://facebook.com/username',
            }),
          })
        )
      })
    })

    it('should accept valid X (Twitter) URL', async () => {
      const { invitationService } = await import('@/lib/services/invitation.service')
      const mockUpdate = vi.mocked(invitationService.updateInvitation)
      mockUpdate.mockResolvedValue({ data: mockInvitation, error: null })

      render(<CoupleInfoForm invitation={mockInvitation} />)

      const input = screen.getByLabelText(/X \(Twitter\)/i)
      fireEvent.change(input, { target: { value: 'https://x.com/username' } })

      const nameInput = screen.getByLabelText(/Nama Mempelai 1/i)
      fireEvent.change(nameInput, { target: { value: 'Updated' } })

      const saveButton = screen.getByRole('button', { name: /Simpan/i })
      fireEvent.click(saveButton)

      await waitFor(() => {
        expect(mockUpdate).toHaveBeenCalledWith(
          'test-invitation-id',
          expect.objectContaining({
            socialMedia: expect.objectContaining({
              x: 'https://x.com/username',
            }),
          })
        )
      })
    })

    it('should accept valid YouTube URL', async () => {
      const { invitationService } = await import('@/lib/services/invitation.service')
      const mockUpdate = vi.mocked(invitationService.updateInvitation)
      mockUpdate.mockResolvedValue({ data: mockInvitation, error: null })

      render(<CoupleInfoForm invitation={mockInvitation} />)

      const input = screen.getByLabelText(/YouTube/i)
      fireEvent.change(input, { target: { value: 'https://youtube.com/@channel' } })

      const nameInput = screen.getByLabelText(/Nama Mempelai 1/i)
      fireEvent.change(nameInput, { target: { value: 'Updated' } })

      const saveButton = screen.getByRole('button', { name: /Simpan/i })
      fireEvent.click(saveButton)

      await waitFor(() => {
        expect(mockUpdate).toHaveBeenCalledWith(
          'test-invitation-id',
          expect.objectContaining({
            socialMedia: expect.objectContaining({
              youtube: 'https://youtube.com/@channel',
            }),
          })
        )
      })
    })

    it('should reject invalid URL format', async () => {
      render(<CoupleInfoForm invitation={mockInvitation} />)

      const input = screen.getByLabelText(/Instagram/i)
      fireEvent.change(input, { target: { value: 'not-a-valid-url' } })

      const nameInput = screen.getByLabelText(/Nama Mempelai 1/i)
      fireEvent.change(nameInput, { target: { value: 'Updated' } })

      const saveButton = screen.getByRole('button', { name: /Simpan/i })
      fireEvent.click(saveButton)

      await waitFor(() => {
        expect(screen.getByText(/Masukkan URL yang valid/i)).toBeInTheDocument()
      })
    })

    it('should allow empty social media URLs', async () => {
      const { invitationService } = await import('@/lib/services/invitation.service')
      const mockUpdate = vi.mocked(invitationService.updateInvitation)
      mockUpdate.mockResolvedValue({ data: mockInvitation, error: null })

      render(<CoupleInfoForm invitation={mockInvitation} />)

      const instagramInput = screen.getByLabelText(/Instagram/i)
      fireEvent.change(instagramInput, { target: { value: '' } })

      const nameInput = screen.getByLabelText(/Nama Mempelai 1/i)
      fireEvent.change(nameInput, { target: { value: 'Updated' } })

      const saveButton = screen.getByRole('button', { name: /Simpan/i })
      fireEvent.click(saveButton)

      await waitFor(() => {
        expect(mockUpdate).toHaveBeenCalledWith(
          'test-invitation-id',
          expect.objectContaining({
            socialMedia: expect.objectContaining({
              instagram: undefined,
            }),
          })
        )
      })
    })

    it('should trim whitespace from social media URLs', async () => {
      const { invitationService } = await import('@/lib/services/invitation.service')
      const mockUpdate = vi.mocked(invitationService.updateInvitation)
      mockUpdate.mockResolvedValue({ data: mockInvitation, error: null })

      render(<CoupleInfoForm invitation={mockInvitation} />)

      const input = screen.getByLabelText(/Instagram/i)
      fireEvent.change(input, { target: { value: '  https://instagram.com/username  ' } })

      const nameInput = screen.getByLabelText(/Nama Mempelai 1/i)
      fireEvent.change(nameInput, { target: { value: 'Updated' } })

      const saveButton = screen.getByRole('button', { name: /Simpan/i })
      fireEvent.click(saveButton)

      await waitFor(() => {
        expect(mockUpdate).toHaveBeenCalledWith(
          'test-invitation-id',
          expect.objectContaining({
            socialMedia: expect.objectContaining({
              instagram: 'https://instagram.com/username',
            }),
          })
        )
      })
    })

    it('should display all social media input fields', () => {
      render(<CoupleInfoForm invitation={mockInvitation} />)

      expect(screen.getByLabelText(/Instagram/i)).toBeInTheDocument()
      expect(screen.getByLabelText(/TikTok/i)).toBeInTheDocument()
      expect(screen.getByLabelText(/Facebook/i)).toBeInTheDocument()
      expect(screen.getByLabelText(/X \(Twitter\)/i)).toBeInTheDocument()
      expect(screen.getByLabelText(/YouTube/i)).toBeInTheDocument()
    })

    it('should show validation error for multiple invalid URLs', async () => {
      render(<CoupleInfoForm invitation={mockInvitation} />)

      const instagramInput = screen.getByLabelText(/Instagram/i)
      const tiktokInput = screen.getByLabelText(/TikTok/i)
      
      fireEvent.change(instagramInput, { target: { value: 'invalid-url-1' } })
      fireEvent.change(tiktokInput, { target: { value: 'invalid-url-2' } })

      const nameInput = screen.getByLabelText(/Nama Mempelai 1/i)
      fireEvent.change(nameInput, { target: { value: 'Updated' } })

      const saveButton = screen.getByRole('button', { name: /Simpan/i })
      fireEvent.click(saveButton)

      await waitFor(() => {
        const errorMessages = screen.getAllByText(/Masukkan URL yang valid/i)
        expect(errorMessages.length).toBeGreaterThanOrEqual(2)
      })
    })
  })

  describe('Form state management', () => {
    it('should populate form with existing invitation data', () => {
      const invitation = {
        ...mockInvitation,
        mempelai1Name: 'Existing Name 1',
        mempelai2Name: 'Existing Name 2',
        subtitle: 'Existing Subtitle',
        socialMedia: {
          instagram: 'https://instagram.com/existing',
          tiktok: '',
          facebook: '',
          x: '',
          youtube: '',
        },
      }

      render(<CoupleInfoForm invitation={invitation} />)

      const input1 = screen.getByLabelText(/Nama Mempelai 1/i) as HTMLInputElement
      const input2 = screen.getByLabelText(/Nama Mempelai 2/i) as HTMLInputElement
      const subtitleInput = screen.getByLabelText(/Subtitle/i) as HTMLInputElement
      const instagramInput = screen.getByLabelText(/Instagram/i) as HTMLInputElement

      expect(input1.value).toBe('Existing Name 1')
      expect(input2.value).toBe('Existing Name 2')
      expect(subtitleInput.value).toBe('Existing Subtitle')
      expect(instagramInput.value).toBe('https://instagram.com/existing')
    })

    it('should enable save button only when form is dirty', () => {
      render(<CoupleInfoForm invitation={mockInvitation} />)

      const saveButton = screen.getByRole('button', { name: /Simpan/i })
      expect(saveButton).toBeDisabled()

      const input = screen.getByLabelText(/Nama Mempelai 1/i)
      fireEvent.change(input, { target: { value: 'Updated Name' } })

      expect(saveButton).not.toBeDisabled()
    })

    it('should enable save button when photo is selected', async () => {
      const { storageService } = await import('@/lib/services/storage.service')
      const mockValidate = vi.mocked(storageService.validateImage)
      mockValidate.mockReturnValue({ valid: true })

      render(<CoupleInfoForm invitation={mockInvitation} />)

      const saveButton = screen.getByRole('button', { name: /Simpan/i })
      expect(saveButton).toBeDisabled()

      const fileInput = screen.getByLabelText(/Pilih foto pasangan/i)
      const file = new File(['photo'], 'couple.jpg', { type: 'image/jpeg' })
      fireEvent.change(fileInput, { target: { files: [file] } })

      await waitFor(() => {
        expect(saveButton).not.toBeDisabled()
      })
    })
  })

  describe('Accessibility', () => {
    it('should have proper ARIA labels for required fields', () => {
      render(<CoupleInfoForm invitation={mockInvitation} />)

      const input1 = screen.getByLabelText(/Nama Mempelai 1/i)
      const input2 = screen.getByLabelText(/Nama Mempelai 2/i)

      expect(input1).toHaveAttribute('aria-required', 'true')
      expect(input2).toHaveAttribute('aria-required', 'true')
    })

    it('should associate error messages with inputs using aria-describedby', async () => {
      render(<CoupleInfoForm invitation={mockInvitation} />)

      const input = screen.getByLabelText(/Nama Mempelai 1/i)
      fireEvent.change(input, { target: { value: '' } })

      const saveButton = screen.getByRole('button', { name: /Simpan/i })
      fireEvent.click(saveButton)

      await waitFor(() => {
        expect(input).toHaveAttribute('aria-describedby', 'mempelai1Name-error')
        expect(screen.getByRole('alert')).toBeInTheDocument()
      })
    })

    it('should have proper role and aria-live for status messages', async () => {
      const { invitationService } = await import('@/lib/services/invitation.service')
      const mockUpdate = vi.mocked(invitationService.updateInvitation)
      mockUpdate.mockResolvedValue({ data: mockInvitation, error: null })

      render(<CoupleInfoForm invitation={mockInvitation} />)

      const input = screen.getByLabelText(/Nama Mempelai 1/i)
      fireEvent.change(input, { target: { value: 'Updated' } })

      const saveButton = screen.getByRole('button', { name: /Simpan/i })
      fireEvent.click(saveButton)

      await waitFor(() => {
        const successMessage = screen.getByText(/berhasil disimpan/i)
        expect(successMessage.closest('[role="status"]')).toBeInTheDocument()
      })
    })
  })
})
