import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import GlobalSettingsForm from './GlobalSettingsForm'
import type { Invitation } from '@/lib/types'

// ---------------------------------------------------------------------------
// Mocks — use vi.hoisted so variables are available when vi.mock is hoisted
// ---------------------------------------------------------------------------

const { mockUpdateInvitation, mockUploadImage, mockValidateImage } = vi.hoisted(() => ({
  mockUpdateInvitation: vi.fn(),
  mockUploadImage: vi.fn(),
  mockValidateImage: vi.fn(),
}))

vi.mock('@/lib/services/invitation.service', () => ({
  invitationService: {
    updateInvitation: mockUpdateInvitation,
  },
}))

vi.mock('@/lib/services/storage.service', () => ({
  storageService: {
    uploadImage: mockUploadImage,
    validateImage: mockValidateImage,
  },
  BUCKETS: {
    COVER_IMAGES: 'cover-images',
  },
}))

// Mock next/image
vi.mock('next/image', () => ({
  default: ({ src, alt, ...props }: { src: string; alt: string; [key: string]: unknown }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} {...props} />
  ),
}))

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function makeInvitation(overrides: Partial<Invitation> = {}): Invitation {
  return {
    id: 'inv-1',
    userId: 'user-1',
    slug: 'budi-ani',
    title: 'Pernikahan Budi & Ani',
    themeId: null,
    isPublished: false,
    mempelai1Name: 'Budi',
    mempelai2Name: 'Ani',
    subtitle: null,
    couplePhotoUrl: null,
    socialMedia: {},
    settings: {
      language: 'id',
      headingFont: 'Playfair Display',
      contentFont: 'Inter',
      fontSize: 'medium',
      coverImageUrl: '',
      openingMessage: 'Selamat datang',
      closingMessage: 'Terima kasih',
      whatsappTemplate: 'Halo [[nama_tamu]]',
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
    ...overrides,
  }
}

const defaultProps = {
  invitationId: 'inv-1',
  userId: 'user-1',
  initialInvitation: makeInvitation(),
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('GlobalSettingsForm', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockUpdateInvitation.mockResolvedValue({ data: makeInvitation(), error: null })
    mockValidateImage.mockReturnValue({ valid: true })
    mockUploadImage.mockResolvedValue({ data: 'https://example.com/cover.jpg', error: null })
  })

  // -------------------------------------------------------------------------
  // Rendering
  // -------------------------------------------------------------------------

  it('renders all form sections', () => {
    render(<GlobalSettingsForm {...defaultProps} />)

    expect(screen.getByRole('heading', { name: /pengaturan dasar/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /tipografi/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /foto sampul/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /pesan/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /template whatsapp/i })).toBeInTheDocument()
  })

  it('renders form fields with initial values', () => {
    render(<GlobalSettingsForm {...defaultProps} />)

    expect(screen.getByLabelText(/judul undangan/i)).toHaveValue('Pernikahan Budi & Ani')
    expect(screen.getByLabelText(/bahasa/i)).toHaveValue('id')
    expect(screen.getByLabelText(/font judul/i)).toHaveValue('Playfair Display')
    expect(screen.getByLabelText(/font konten/i)).toHaveValue('Inter')
    expect(screen.getByLabelText(/ukuran font/i)).toHaveValue('medium')
    expect(screen.getByLabelText(/pesan pembuka/i)).toHaveValue('Selamat datang')
    expect(screen.getByLabelText(/pesan penutup/i)).toHaveValue('Terima kasih')
    expect(screen.getByLabelText(/pesan template/i)).toHaveValue('Halo [[nama_tamu]]')
  })

  it('renders language options', () => {
    render(<GlobalSettingsForm {...defaultProps} />)

    const languageSelect = screen.getByLabelText(/bahasa/i)
    expect(languageSelect).toBeInTheDocument()
    expect(screen.getByRole('option', { name: /indonesia/i })).toBeInTheDocument()
    expect(screen.getByRole('option', { name: /english/i })).toBeInTheDocument()
  })

  it('renders font size options', () => {
    render(<GlobalSettingsForm {...defaultProps} />)

    expect(screen.getByRole('option', { name: /kecil/i })).toBeInTheDocument()
    expect(screen.getByRole('option', { name: /sedang/i })).toBeInTheDocument()
    expect(screen.getByRole('option', { name: /besar/i })).toBeInTheDocument()
  })

  it('renders save button', () => {
    render(<GlobalSettingsForm {...defaultProps} />)

    expect(screen.getByRole('button', { name: /simpan pengaturan/i })).toBeInTheDocument()
  })

  // -------------------------------------------------------------------------
  // Form validation
  // -------------------------------------------------------------------------

  it('shows validation error when title is empty', async () => {
    const user = userEvent.setup()
    render(<GlobalSettingsForm {...defaultProps} />)

    const titleInput = screen.getByLabelText(/judul undangan/i)
    await user.clear(titleInput)

    const saveButton = screen.getByRole('button', { name: /simpan pengaturan/i })
    await user.click(saveButton)

    await waitFor(() => {
      expect(screen.getByText(/judul undangan wajib diisi/i)).toBeInTheDocument()
    })
  })

  // -------------------------------------------------------------------------
  // Cover image upload - Requirements 9.2, 9.3
  // -------------------------------------------------------------------------

  it('shows cover image upload input', () => {
    render(<GlobalSettingsForm {...defaultProps} />)

    expect(screen.getByLabelText(/pilih foto sampul/i)).toBeInTheDocument()
  })

  it('shows error when cover image type is invalid', async () => {
    mockValidateImage.mockReturnValue({
      valid: false,
      error: 'Tipe file tidak valid. Hanya JPEG, PNG, dan WebP yang diterima.',
    })

    render(<GlobalSettingsForm {...defaultProps} />)

    const file = new File(['data'], 'cover.gif', { type: 'image/gif' })
    const input = screen.getByLabelText(/pilih foto sampul/i)

    const { fireEvent } = await import('@testing-library/react')
    fireEvent.change(input, { target: { files: [file] } })

    await waitFor(() => {
      expect(screen.getByText(/tipe file tidak valid/i)).toBeInTheDocument()
    })
  })

  it('shows error when cover image size exceeds 2MB', async () => {
    mockValidateImage.mockReturnValue({
      valid: false,
      error: 'Ukuran file melebihi batas 2 MB.',
    })

    render(<GlobalSettingsForm {...defaultProps} />)

    const file = new File(['data'], 'large.jpg', { type: 'image/jpeg' })
    const input = screen.getByLabelText(/pilih foto sampul/i)

    const { fireEvent } = await import('@testing-library/react')
    fireEvent.change(input, { target: { files: [file] } })

    await waitFor(() => {
      expect(screen.getByText(/ukuran file melebihi batas 2 mb/i)).toBeInTheDocument()
    })
  })

  it('shows file name after valid cover image is selected', async () => {
    mockValidateImage.mockReturnValue({ valid: true })

    render(<GlobalSettingsForm {...defaultProps} />)

    const file = new File(['data'], 'cover.jpg', { type: 'image/jpeg' })
    const input = screen.getByLabelText(/pilih foto sampul/i)

    const { fireEvent } = await import('@testing-library/react')
    fireEvent.change(input, { target: { files: [file] } })

    await waitFor(() => {
      expect(screen.getByText(/cover\.jpg/i)).toBeInTheDocument()
    })
  })

  // -------------------------------------------------------------------------
  // WhatsApp template - Requirement 9.7
  // -------------------------------------------------------------------------

  it('shows WhatsApp template variable hint', () => {
    render(<GlobalSettingsForm {...defaultProps} />)

    expect(screen.getByText(/\[\[nama_variabel\]\]/i)).toBeInTheDocument()
  })

  it('allows typing WhatsApp template with [[variable_name]] syntax', async () => {
    const user = userEvent.setup()
    render(<GlobalSettingsForm {...defaultProps} />)

    const templateInput = screen.getByLabelText(/pesan template/i)
    await user.clear(templateInput)
    // Use fireEvent to avoid userEvent special character handling for [[ ]]
    const { fireEvent } = await import('@testing-library/react')
    fireEvent.change(templateInput, {
      target: { value: 'Halo [[nama_tamu]], undangan: [[link_undangan]]' },
    })

    expect(templateInput).toHaveValue('Halo [[nama_tamu]], undangan: [[link_undangan]]')
  })

  // -------------------------------------------------------------------------
  // Save functionality
  // -------------------------------------------------------------------------

  it('calls updateInvitation with correct data on save', async () => {
    const user = userEvent.setup()
    render(<GlobalSettingsForm {...defaultProps} />)

    const saveButton = screen.getByRole('button', { name: /simpan pengaturan/i })
    await user.click(saveButton)

    await waitFor(() => {
      expect(mockUpdateInvitation).toHaveBeenCalledWith(
        'inv-1',
        expect.objectContaining({
          title: 'Pernikahan Budi & Ani',
          settings: expect.objectContaining({
            language: 'id',
            headingFont: 'Playfair Display',
            contentFont: 'Inter',
            fontSize: 'medium',
          }),
        }),
      )
    })
  })

  it('shows success message after successful save', async () => {
    const user = userEvent.setup()
    render(<GlobalSettingsForm {...defaultProps} />)

    const saveButton = screen.getByRole('button', { name: /simpan pengaturan/i })
    await user.click(saveButton)

    await waitFor(() => {
      expect(screen.getByText(/pengaturan berhasil disimpan/i)).toBeInTheDocument()
    })
  })

  it('shows error message when save fails', async () => {
    const user = userEvent.setup()
    mockUpdateInvitation.mockResolvedValue({ data: null, error: 'Gagal menyimpan' })

    render(<GlobalSettingsForm {...defaultProps} />)

    const saveButton = screen.getByRole('button', { name: /simpan pengaturan/i })
    await user.click(saveButton)

    await waitFor(() => {
      expect(screen.getByText(/gagal menyimpan/i)).toBeInTheDocument()
    })
  })

  it('uploads cover image and saves URL on submit', async () => {
    const user = userEvent.setup()
    mockValidateImage.mockReturnValue({ valid: true })
    mockUploadImage.mockResolvedValue({ data: 'https://example.com/cover.jpg', error: null })

    render(<GlobalSettingsForm {...defaultProps} />)

    const file = new File(['data'], 'cover.jpg', { type: 'image/jpeg' })
    const input = screen.getByLabelText(/pilih foto sampul/i)

    const { fireEvent } = await import('@testing-library/react')
    fireEvent.change(input, { target: { files: [file] } })

    const saveButton = screen.getByRole('button', { name: /simpan pengaturan/i })
    await user.click(saveButton)

    await waitFor(() => {
      expect(mockUploadImage).toHaveBeenCalledWith(file, 'cover-images', 'user-1', 'inv-1')
      expect(mockUpdateInvitation).toHaveBeenCalledWith(
        'inv-1',
        expect.objectContaining({
          settings: expect.objectContaining({
            coverImageUrl: 'https://example.com/cover.jpg',
          }),
        }),
      )
    })
  })

  it('shows error when cover image upload fails', async () => {
    const user = userEvent.setup()
    mockValidateImage.mockReturnValue({ valid: true })
    mockUploadImage.mockResolvedValue({ data: null, error: 'Upload failed' })

    render(<GlobalSettingsForm {...defaultProps} />)

    const file = new File(['data'], 'cover.jpg', { type: 'image/jpeg' })
    const input = screen.getByLabelText(/pilih foto sampul/i)

    const { fireEvent } = await import('@testing-library/react')
    fireEvent.change(input, { target: { files: [file] } })

    const saveButton = screen.getByRole('button', { name: /simpan pengaturan/i })
    await user.click(saveButton)

    await waitFor(() => {
      expect(screen.getByText(/gagal mengunggah foto sampul/i)).toBeInTheDocument()
    })
  })
})
