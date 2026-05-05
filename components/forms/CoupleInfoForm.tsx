'use client'

import { useState, useRef, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import Image from 'next/image'
import { invitationService } from '@/lib/services/invitation.service'
import { storageService, BUCKETS } from '@/lib/services/storage.service'
import type { Invitation } from '@/lib/types'

const optionalUrl = z
  .string()
  .optional()
  .refine(
    (val) => !val || val.trim() === '' || z.string().url().safeParse(val.trim()).success,
    { message: 'Masukkan URL yang valid (contoh: https://instagram.com/username)' },
  )

const coupleInfoSchema = z.object({
  mempelai1Name: z.string().min(1, 'Nama Mempelai 1 wajib diisi'),
  mempelai2Name: z.string().min(1, 'Nama Mempelai 2 wajib diisi'),
  mempelai1Parent: z.string().optional(),
  mempelai2Parent: z.string().optional(),
  mempelai1Instagram: z.string().optional(),
  mempelai2Instagram: z.string().optional(),
  mempelai1Role: z.string().optional(),
  mempelai2Role: z.string().optional(),
  subtitle: z.string().optional(),
  socialMedia: z.object({
    instagram: optionalUrl,
    tiktok: optionalUrl,
    facebook: optionalUrl,
    x: optionalUrl,
    youtube: optionalUrl,
  }),
})

type CoupleInfoFormValues = z.infer<typeof coupleInfoSchema>

interface CoupleInfoFormProps {
  invitation: Invitation
}

// Reusable photo upload sub-component
function PhotoUpload({
  label,
  preview,
  onFileChange,
  error,
  inputId,
}: {
  label: string
  preview: string | null
  onFileChange: (file: File) => void
  error: string | null
  inputId: string
}) {
  const ref = useRef<HTMLInputElement>(null)

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const validation = storageService.validateImage(file)
    if (!validation.valid) return
    onFileChange(file)
    if (ref.current) ref.current.value = ''
  }

  return (
    <div className="flex flex-col items-center gap-2">
      <div
        className="w-24 h-24 rounded-full overflow-hidden border-2 border-dmc-163/20 bg-ivory flex items-center justify-center"
        aria-label={label}
      >
        {preview ? (
          <Image src={preview} alt={label} width={96} height={96} className="w-full h-full object-cover" unoptimized={preview.startsWith('blob:')} />
        ) : (
          <svg className="h-8 w-8 text-accent-mid/40" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
        )}
      </div>
      <input ref={ref} id={inputId} type="file" accept="image/jpeg,image/png,image/webp" onChange={handleChange} className="sr-only" aria-label={`Pilih ${label}`} />
      <label htmlFor={inputId} className="cursor-pointer text-xs text-accent-dark border border-dmc-163/20 px-3 py-1 hover:bg-accent-light/30 transition-colors">
        Pilih Foto
      </label>
      {error && <p className="text-xs text-red-500" role="alert">{error}</p>}
      <p className="text-xs text-accent-mid/60">JPEG, PNG, WebP. Maks 2MB</p>
    </div>
  )
}

export default function CoupleInfoForm({ invitation }: CoupleInfoFormProps) {
  const { register, handleSubmit, getValues, formState: { errors, isDirty, isSubmitting } } = useForm<CoupleInfoFormValues>({
    resolver: zodResolver(coupleInfoSchema),
    defaultValues: {
      mempelai1Name: invitation.mempelai1Name ?? '',
      mempelai2Name: invitation.mempelai2Name ?? '',
      mempelai1Parent: invitation.mempelai1Parent ?? '',
      mempelai2Parent: invitation.mempelai2Parent ?? '',
      mempelai1Instagram: invitation.mempelai1Instagram ?? '',
      mempelai2Instagram: invitation.mempelai2Instagram ?? '',
      mempelai1Role: invitation.mempelai1Role ?? 'Putri dari',
      mempelai2Role: invitation.mempelai2Role ?? 'Putra dari',
      subtitle: invitation.subtitle ?? '',
      socialMedia: {
        instagram: invitation.socialMedia?.instagram ?? '',
        tiktok: invitation.socialMedia?.tiktok ?? '',
        facebook: invitation.socialMedia?.facebook ?? '',
        x: invitation.socialMedia?.x ?? '',
        youtube: invitation.socialMedia?.youtube ?? '',
      },
    },
  })

  // Individual photo states
  const [photo1Preview, setPhoto1Preview] = useState<string | null>(invitation.mempelai1PhotoUrl ?? null)
  const [photo1File, setPhoto1File] = useState<File | null>(null)
  const [photo1Error, setPhoto1Error] = useState<string | null>(null)

  const [photo2Preview, setPhoto2Preview] = useState<string | null>(invitation.mempelai2PhotoUrl ?? null)
  const [photo2File, setPhoto2File] = useState<File | null>(null)
  const [photo2Error, setPhoto2Error] = useState<string | null>(null)

  // Shared couple photo
  const [couplePreview, setCouplePreview] = useState<string | null>(invitation.couplePhotoUrl ?? null)
  const [coupleFile, setCoupleFile] = useState<File | null>(null)
  const [coupleError, setCoupleError] = useState<string | null>(null)
  const coupleInputRef = useRef<HTMLInputElement>(null)

  const [saveError, setSaveError] = useState<string | null>(null)
  const [saveSuccess, setSaveSuccess] = useState(false)
  const [autoSaveStatus, setAutoSaveStatus] = useState<'saving' | 'saved' | 'error' | null>(null)
  const [isUploadingPhotos, setIsUploadingPhotos] = useState(false)

  useEffect(() => {
    if (!saveSuccess) return
    const t = setTimeout(() => setSaveSuccess(false), 3000)
    return () => clearTimeout(t)
  }, [saveSuccess])

  useEffect(() => {
    if (autoSaveStatus !== 'saved') return
    const t = setTimeout(() => setAutoSaveStatus(null), 3000)
    return () => clearTimeout(t)
  }, [autoSaveStatus])

  // Auto-save text fields
  useEffect(() => {
    if (!isDirty) return
    const timer = setTimeout(async () => {
      const v = getValues()
      setAutoSaveStatus('saving')
      const result = await invitationService.updateInvitation(invitation.id, {
        mempelai1Name: v.mempelai1Name.trim(),
        mempelai2Name: v.mempelai2Name.trim(),
        mempelai1Parent: v.mempelai1Parent?.trim() || null,
        mempelai2Parent: v.mempelai2Parent?.trim() || null,
        mempelai1Instagram: v.mempelai1Instagram?.trim() || null,
        mempelai2Instagram: v.mempelai2Instagram?.trim() || null,
        mempelai1Role: v.mempelai1Role?.trim() || 'Putri dari',
        mempelai2Role: v.mempelai2Role?.trim() || 'Putra dari',
        subtitle: v.subtitle?.trim() || null,
        socialMedia: {
          instagram: v.socialMedia.instagram?.trim() || undefined,
          tiktok: v.socialMedia.tiktok?.trim() || undefined,
          facebook: v.socialMedia.facebook?.trim() || undefined,
          x: v.socialMedia.x?.trim() || undefined,
          youtube: v.socialMedia.youtube?.trim() || undefined,
        },
      })
      setAutoSaveStatus(result.error ? 'error' : 'saved')
    }, 30000)
    return () => clearTimeout(timer)
  }, [isDirty, getValues, invitation.id])

  function handlePhoto1Change(file: File) {
    setPhoto1Error(null)
    const v = storageService.validateImage(file)
    if (!v.valid) { setPhoto1Error(v.error ?? 'File tidak valid'); return }
    setPhoto1Preview(URL.createObjectURL(file))
    setPhoto1File(file)
  }

  function handlePhoto2Change(file: File) {
    setPhoto2Error(null)
    const v = storageService.validateImage(file)
    if (!v.valid) { setPhoto2Error(v.error ?? 'File tidak valid'); return }
    setPhoto2Preview(URL.createObjectURL(file))
    setPhoto2File(file)
  }

  function handleCoupleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setCoupleError(null)
    const v = storageService.validateImage(file)
    if (!v.valid) { setCoupleError(v.error ?? 'File tidak valid'); if (coupleInputRef.current) coupleInputRef.current.value = ''; return }
    setCouplePreview(URL.createObjectURL(file))
    setCoupleFile(file)
  }

  async function onSubmit(values: CoupleInfoFormValues) {
    setSaveError(null)
    setSaveSuccess(false)
    setIsUploadingPhotos(true)

    let mempelai1PhotoUrl = invitation.mempelai1PhotoUrl
    let mempelai2PhotoUrl = invitation.mempelai2PhotoUrl
    let couplePhotoUrl = invitation.couplePhotoUrl

    // Upload individual photos
    if (photo1File) {
      const r = await storageService.uploadImage(photo1File, BUCKETS.MEMPELAI_PHOTOS, invitation.userId, `${invitation.id}-1`)
      if (r.error) { setSaveError(`Gagal upload foto mempelai 1: ${r.error}`); setIsUploadingPhotos(false); return }
      mempelai1PhotoUrl = r.data
    }
    if (photo2File) {
      const r = await storageService.uploadImage(photo2File, BUCKETS.MEMPELAI_PHOTOS, invitation.userId, `${invitation.id}-2`)
      if (r.error) { setSaveError(`Gagal upload foto mempelai 2: ${r.error}`); setIsUploadingPhotos(false); return }
      mempelai2PhotoUrl = r.data
    }
    if (coupleFile) {
      const r = await storageService.uploadImage(coupleFile, BUCKETS.COUPLE_PHOTOS, invitation.userId, invitation.id)
      if (r.error) { setSaveError(`Gagal upload foto pasangan: ${r.error}`); setIsUploadingPhotos(false); return }
      couplePhotoUrl = r.data
    }

    setIsUploadingPhotos(false)

    const result = await invitationService.updateInvitation(invitation.id, {
      mempelai1Name: values.mempelai1Name.trim(),
      mempelai2Name: values.mempelai2Name.trim(),
      mempelai1Parent: values.mempelai1Parent?.trim() || null,
      mempelai2Parent: values.mempelai2Parent?.trim() || null,
      mempelai1Instagram: values.mempelai1Instagram?.trim() || null,
      mempelai2Instagram: values.mempelai2Instagram?.trim() || null,
      mempelai1Role: values.mempelai1Role?.trim() || 'Putri dari',
      mempelai2Role: values.mempelai2Role?.trim() || 'Putra dari',
      subtitle: values.subtitle?.trim() || null,
      couplePhotoUrl,
      mempelai1PhotoUrl,
      mempelai2PhotoUrl,
      socialMedia: {
        instagram: values.socialMedia.instagram?.trim() || undefined,
        tiktok: values.socialMedia.tiktok?.trim() || undefined,
        facebook: values.socialMedia.facebook?.trim() || undefined,
        x: values.socialMedia.x?.trim() || undefined,
        youtube: values.socialMedia.youtube?.trim() || undefined,
      },
    })

    if (result.error) { setSaveError(result.error); return }
    setPhoto1File(null); setPhoto2File(null); setCoupleFile(null)
    setSaveSuccess(true)
  }

  const isBusy = isSubmitting || isUploadingPhotos

  const inputClass = (hasError: boolean) =>
    `w-full border px-3 py-2 text-sm text-accent-ink placeholder-accent-mid/50 focus:outline-none focus:border-accent-dark bg-cream ${hasError ? 'border-red-400' : 'border-dmc-163/20'}`

  const labelClass = 'block text-xs tracking-widest uppercase text-accent-mid mb-1.5'

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-8">

      {/* ── Per-person sections ─────────────────────────────────────────── */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">

        {/* Mempelai 1 */}
        <section className="border border-dmc-163/15 bg-ivory p-5 space-y-4" aria-labelledby="m1-heading">
          <h2 id="m1-heading" className="font-serif text-base font-medium text-accent-ink">Mempelai 1 (Wanita)</h2>

          <PhotoUpload
            label="Foto Mempelai 1"
            preview={photo1Preview}
            onFileChange={handlePhoto1Change}
            error={photo1Error}
            inputId="photo1-input"
          />

          <div>
            <label htmlFor="m1name" className={labelClass}>Nama Lengkap *</label>
            <input id="m1name" type="text" {...register('mempelai1Name')} placeholder="Nama lengkap" className={inputClass(!!errors.mempelai1Name)} />
            {errors.mempelai1Name && <p className="mt-1 text-xs text-red-500" role="alert">{errors.mempelai1Name.message}</p>}
          </div>

          <div>
            <label htmlFor="m1role" className={labelClass}>Label Peran</label>
            <input id="m1role" type="text" {...register('mempelai1Role')} placeholder="Putri dari" className={inputClass(false)} />
          </div>

          <div>
            <label htmlFor="m1parent" className={labelClass}>Nama Orang Tua</label>
            <input id="m1parent" type="text" {...register('mempelai1Parent')} placeholder="Bapak X & Ibu Y" className={inputClass(false)} />
          </div>

          <div>
            <label htmlFor="m1ig" className={labelClass}>Instagram</label>
            <div className="flex items-center border border-dmc-163/20 bg-cream overflow-hidden">
              <span className="px-2 text-accent-mid/60 text-sm">@</span>
              <input id="m1ig" type="text" {...register('mempelai1Instagram')} placeholder="username" className="flex-1 px-2 py-2 text-sm text-accent-ink placeholder-accent-mid/50 focus:outline-none bg-transparent" />
            </div>
          </div>
        </section>

        {/* Mempelai 2 */}
        <section className="border border-dmc-163/15 bg-ivory p-5 space-y-4" aria-labelledby="m2-heading">
          <h2 id="m2-heading" className="font-serif text-base font-medium text-accent-ink">Mempelai 2 (Pria)</h2>

          <PhotoUpload
            label="Foto Mempelai 2"
            preview={photo2Preview}
            onFileChange={handlePhoto2Change}
            error={photo2Error}
            inputId="photo2-input"
          />

          <div>
            <label htmlFor="m2name" className={labelClass}>Nama Lengkap *</label>
            <input id="m2name" type="text" {...register('mempelai2Name')} placeholder="Nama lengkap" className={inputClass(!!errors.mempelai2Name)} />
            {errors.mempelai2Name && <p className="mt-1 text-xs text-red-500" role="alert">{errors.mempelai2Name.message}</p>}
          </div>

          <div>
            <label htmlFor="m2role" className={labelClass}>Label Peran</label>
            <input id="m2role" type="text" {...register('mempelai2Role')} placeholder="Putra dari" className={inputClass(false)} />
          </div>

          <div>
            <label htmlFor="m2parent" className={labelClass}>Nama Orang Tua</label>
            <input id="m2parent" type="text" {...register('mempelai2Parent')} placeholder="Bapak A & Ibu B" className={inputClass(false)} />
          </div>

          <div>
            <label htmlFor="m2ig" className={labelClass}>Instagram</label>
            <div className="flex items-center border border-dmc-163/20 bg-cream overflow-hidden">
              <span className="px-2 text-accent-mid/60 text-sm">@</span>
              <input id="m2ig" type="text" {...register('mempelai2Instagram')} placeholder="username" className="flex-1 px-2 py-2 text-sm text-accent-ink placeholder-accent-mid/50 focus:outline-none bg-transparent" />
            </div>
          </div>
        </section>
      </div>

      {/* ── Shared couple photo ─────────────────────────────────────────── */}
      <section aria-labelledby="couple-photo-heading" className="border border-dmc-163/15 bg-ivory p-5 space-y-4">
        <h2 id="couple-photo-heading" className="font-serif text-base font-medium text-accent-ink">Foto Bersama</h2>
        <p className="text-xs text-accent-mid">Digunakan sebagai foto hero/background undangan.</p>

        <div className="flex flex-col sm:flex-row gap-5 items-start">
          <div className="w-36 h-36 border border-dmc-163/20 overflow-hidden bg-cream flex items-center justify-center flex-shrink-0">
            {couplePreview ? (
              <Image src={couplePreview} alt="Foto pasangan" width={144} height={144} className="w-full h-full object-cover" unoptimized={couplePreview.startsWith('blob:')} />
            ) : (
              <svg className="h-10 w-10 text-accent-mid/30" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            )}
          </div>
          <div>
            <input ref={coupleInputRef} id="couple-photo-input" type="file" accept="image/jpeg,image/png,image/webp" onChange={handleCoupleChange} className="sr-only" aria-label="Pilih foto pasangan" />
            <label htmlFor="couple-photo-input" className="cursor-pointer inline-flex items-center gap-2 border border-dmc-163/20 bg-cream px-4 py-2 text-sm text-accent-mid hover:bg-accent-light/30 transition-colors">
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
              </svg>
              Pilih Foto
            </label>
            <p className="mt-2 text-xs text-accent-mid/60">JPEG, PNG, WebP. Maks 2MB.</p>
            {coupleError && <p className="mt-1 text-xs text-red-500" role="alert">{coupleError}</p>}
          </div>
        </div>
      </section>

      {/* ── Subtitle (legacy) ───────────────────────────────────────────── */}
      <section className="border border-dmc-163/15 bg-ivory p-5 space-y-3">
        <h2 className="font-serif text-base font-medium text-accent-ink">Subtitle Undangan</h2>
        <p className="text-xs text-accent-mid">Teks singkat di bawah nama pasangan (opsional).</p>
        <input
          id="subtitle"
          type="text"
          {...register('subtitle')}
          placeholder="Contoh: Sabtu, 01 Agustus 2026"
          className={inputClass(false)}
        />
      </section>

      {/* ── Social media ────────────────────────────────────────────────── */}
      <section aria-labelledby="social-media-heading" className="border border-dmc-163/15 bg-ivory p-5 space-y-4">
        <h2 id="social-media-heading" className="font-serif text-base font-medium text-accent-ink">
          Media Sosial <span className="text-xs font-normal text-accent-mid">(opsional — tautan undangan)</span>
        </h2>

        {([
          { key: 'instagram' as const, label: 'Instagram', placeholder: 'https://instagram.com/username' },
          { key: 'tiktok' as const, label: 'TikTok', placeholder: 'https://tiktok.com/@username' },
          { key: 'facebook' as const, label: 'Facebook', placeholder: 'https://facebook.com/username' },
          { key: 'x' as const, label: 'X (Twitter)', placeholder: 'https://x.com/username' },
          { key: 'youtube' as const, label: 'YouTube', placeholder: 'https://youtube.com/@channel' },
        ]).map(({ key, label, placeholder }) => (
          <div key={key}>
            <label htmlFor={`sm-${key}`} className={labelClass}>{label}</label>
            <input
              id={`sm-${key}`}
              type="url"
              {...register(`socialMedia.${key}`)}
              placeholder={placeholder}
              className={inputClass(!!errors.socialMedia?.[key])}
            />
            {errors.socialMedia?.[key] && (
              <p className="mt-1 text-xs text-red-500" role="alert">{errors.socialMedia[key]?.message}</p>
            )}
          </div>
        ))}
      </section>

      {/* ── Feedback ────────────────────────────────────────────────────── */}
      {autoSaveStatus === 'saving' && (
        <p className="text-xs text-accent-mid" role="status">Menyimpan otomatis...</p>
      )}
      {autoSaveStatus === 'saved' && (
        <p className="text-xs text-accent-dark" role="status">✓ Tersimpan otomatis</p>
      )}
      {saveError && (
        <div className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">{saveError}</div>
      )}
      {saveSuccess && (
        <div className="border border-dmc-163/20 bg-accent-light px-4 py-3 text-sm text-accent-ink" role="status">
          Informasi pasangan berhasil disimpan.
        </div>
      )}

      <div className="flex justify-end pt-4 border-t border-dmc-163/15">
        <button
          type="submit"
          disabled={isBusy}
          className="bg-accent-ink text-cream px-6 py-2.5 text-sm tracking-wide hover:bg-accent-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          aria-busy={isBusy}
        >
          {isBusy ? 'Menyimpan...' : 'Simpan'}
        </button>
      </div>
    </form>
  )
}
