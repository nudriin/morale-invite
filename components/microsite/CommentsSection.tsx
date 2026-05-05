'use client'

/**
 * CommentsSection — allows guests to submit and view comments/wishes.
 *
 * Requirements: 7.1, 7.2, 7.3, 7.4, 7.5, 7.6
 */

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { Invitation, Comment } from '@/lib/types'
import type { ThemeConfig } from '@/lib/utils/theme'
import { cardShapeRadius, cardBgStyle } from '@/lib/utils/theme'
import SectionBackgroundWrapper from '@/components/microsite/SectionBackgroundWrapper'

interface CommentsSectionProps {
  invitation: Invitation
  theme?: ThemeConfig
}

interface CommentFormState {
  guestName: string
  message: string
}

const initialFormState: CommentFormState = {
  guestName: '',
  message: '',
}

export default function CommentsSection({ invitation, theme = {} }: CommentsSectionProps) {
  const [form, setForm] = useState<CommentFormState>(initialFormState)
  const [errors, setErrors] = useState<Partial<Record<keyof CommentFormState, string>>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitSuccess, setSubmitSuccess] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [comments, setComments] = useState<Comment[]>([])
  const [isLoadingComments, setIsLoadingComments] = useState(false)

  // Load approved comments if public visibility is enabled
  useEffect(() => {
    if (!invitation.commentsEnabled || !invitation.commentsPublic) return

    async function loadComments() {
      setIsLoadingComments(true)
      try {
        const supabase = createClient()
        const { data } = await supabase
          .from('comments')
          .select('*')
          .eq('invitation_id', invitation.id)
          .eq('is_approved', true)
          .order('created_at', { ascending: false })

        if (data) {
          setComments(
            data.map((row) => ({
              id: row.id,
              invitationId: row.invitation_id,
              guestName: row.guest_name,
              message: row.message,
              isApproved: row.is_approved,
              createdAt: row.created_at,
            }))
          )
        }
      } catch {
        // Silently fail — comments are non-critical
      } finally {
        setIsLoadingComments(false)
      }
    }

    loadComments()
  }, [invitation.id, invitation.commentsEnabled, invitation.commentsPublic])

  // Don't render if comments are disabled
  if (!invitation.commentsEnabled) {
    return null
  }

  function validate(): boolean {
    const newErrors: Partial<Record<keyof CommentFormState, string>> = {}

    if (!form.guestName.trim()) {
      newErrors.guestName = 'Nama wajib diisi'
    }

    if (!form.message.trim()) {
      newErrors.message = 'Pesan wajib diisi'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSubmitError(null)

    if (!validate()) return

    setIsSubmitting(true)

    try {
      const supabase = createClient()
      const { error } = await supabase.from('comments').insert({
        invitation_id: invitation.id,
        guest_name: form.guestName.trim(),
        message: form.message.trim(),
      })

      if (error) {
        setSubmitError('Gagal mengirim ucapan. Silakan coba lagi.')
      } else {
        setSubmitSuccess(true)
        setForm(initialFormState)
      }
    } catch {
      setSubmitError('Terjadi kesalahan. Silakan coba lagi.')
    } finally {
      setIsSubmitting(false)
    }
  }

  function formatDate(dateStr: string): string {
    try {
      return new Date(dateStr).toLocaleDateString('id-ID', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    } catch {
      return dateStr
    }
  }

  const isDark = theme.darkMode === true
  const primary   = theme.primaryColor   ?? (isDark ? '#c1cba5' : '#424b2e')
  const secondary = theme.secondaryColor ?? '#735a35'
  const surface   = theme.surfaceColor   ?? (isDark ? '#1b1c19' : '#fbf9f4')
  const surfaceContainer = theme.surfaceContainerColor ?? (isDark ? '#2c2d29' : '#f0eee9')
  const textColor = theme.textColor ?? (isDark ? '#e4e2dd' : '#1b1c19')
  const mutedColor = theme.mutedColor ?? '#77786e'
  const accentColor = theme.accentColor ?? primary
  const heading = theme.headingFont ?? 'Noto Serif'
  const body    = theme.contentFont ?? 'Manrope'
  const isStitch = theme.heroStyle === 'stitch-olive'

  const cardRadius = cardShapeRadius(theme.cardShape)
  const cardBg     = cardBgStyle(theme.cardBackground, surfaceContainer, mutedColor, primary)

  return (
    <SectionBackgroundWrapper
      sectionKey="comments"
      theme={theme}
      invitation={invitation}
      className="py-16 px-4"
      ariaLabel="Ucapan dan doa"
    >
      <div className="max-w-2xl mx-auto">
        {/* Section header */}
        <div className="flex items-center justify-center gap-4 mb-8">
          <div className="h-px flex-1" style={{ background: `linear-gradient(to right, transparent, ${mutedColor}60)` }} />
          <h2 className="text-2xl font-light italic" style={{ fontFamily: `"${heading}", Georgia, serif`, color: primary }}>
            Ucapan &amp; Doa
          </h2>
          <div className="h-px flex-1" style={{ background: `linear-gradient(to left, transparent, ${mutedColor}60)` }} />
        </div>

        {invitation.commentsPublic && (
          <p className="text-center text-xs tracking-widest uppercase mb-8" style={{ color: mutedColor, fontFamily: `"${body}", sans-serif` }}>
            {comments.length} ucapan
          </p>
        )}

        {/* Comment form */}
        {submitSuccess ? (
          <div className="p-6 text-center mb-8 border" style={{ borderColor: `${primary}30`, backgroundColor: `${primary}08` }}>
            <p className="font-medium" style={{ color: primary, fontFamily: `"${body}", sans-serif` }}>
              Ucapan Anda telah berhasil dikirim. Terima kasih!
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-6 mb-10 border relative" style={{ ...cardBg, padding: theme.cardShape === 'arch' ? '5rem 2rem 2rem' : '2rem', borderRadius: cardRadius }}>
            {theme.cardShape === 'arch' && (
              <div className="absolute top-8 left-1/2 -translate-x-1/2 text-center" aria-hidden="true" style={{ color: mutedColor }}>
                <svg className="w-6 h-6 mx-auto opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/>
                </svg>
              </div>
            )}
            {/* Guest name */}
            <div>
              <label htmlFor="comment-guest-name" className="block text-xs tracking-widest uppercase mb-2" style={{ color: mutedColor, fontFamily: `"${body}", sans-serif` }}>
                Nama <span className="text-red-400" aria-hidden="true">*</span>
              </label>
              <input
                id="comment-guest-name"
                type="text"
                value={form.guestName}
                onChange={(e) => setForm((f) => ({ ...f, guestName: e.target.value }))}
                className="w-full bg-transparent border-0 border-b px-0 py-2 text-sm focus:outline-none focus:ring-0 transition-colors"
                style={{ borderColor: mutedColor, color: textColor, fontFamily: `"${body}", sans-serif` }}
                placeholder="Nama Anda"
                aria-required="true"
              />
              {errors.guestName && <p className="mt-1 text-xs text-red-400" role="alert">{errors.guestName}</p>}
            </div>

            {/* Message */}
            <div>
              <label htmlFor="comment-message" className="block text-xs tracking-widest uppercase mb-2" style={{ color: mutedColor, fontFamily: `"${body}", sans-serif` }}>
                Ucapan &amp; Doa <span className="text-red-400" aria-hidden="true">*</span>
              </label>
              <textarea
                id="comment-message"
                value={form.message}
                onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                rows={3}
                className="w-full bg-transparent border-0 border-b px-0 py-2 text-sm focus:outline-none focus:ring-0 resize-none transition-colors"
                style={{ borderColor: mutedColor, color: textColor, fontFamily: `"${body}", sans-serif` }}
                placeholder="Tulis ucapan dan doa untuk pengantin..."
                aria-required="true"
              />
              {errors.message && <p className="mt-1 text-xs text-red-400" role="alert">{errors.message}</p>}
            </div>

            {submitError && <p className="text-sm text-red-400" role="alert">{submitError}</p>}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-4 text-xs tracking-widest uppercase transition-all hover:opacity-90 disabled:opacity-50 flex items-center justify-center gap-2"
              style={{
                backgroundColor: primary,
                color: '#ffffff',
                borderRadius: isStitch ? '0.5rem' : '0',
                fontFamily: `"${body}", sans-serif`,
              }}
            >
              {isSubmitting ? 'Mengirim...' : 'Kirim Ucapan'}
              {!isSubmitting && (
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
              )}
            </button>
          </form>
        )}

        {/* Comments list */}
        {invitation.commentsPublic && (
          <div className="space-y-4">
            {isLoadingComments && (
              <p className="text-center text-sm" style={{ color: mutedColor }}>Memuat ucapan...</p>
            )}
            {!isLoadingComments && comments.length === 0 && (
              <p className="text-center text-sm" style={{ color: mutedColor }}>
                Belum ada ucapan. Jadilah yang pertama!
              </p>
            )}
            {comments.map((comment, idx) => (
              <article
                key={comment.id}
                className="p-6 border"
                style={{
                  ...cardBg,
                  borderLeft: `4px solid ${idx % 2 === 0 ? primary : mutedColor}`,
                  borderRadius: cardRadius,
                }}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs tracking-widest uppercase font-semibold" style={{ color: primary, fontFamily: `"${body}", sans-serif` }}>
                    {comment.guestName}
                  </span>
                  <time dateTime={comment.createdAt} className="text-xs italic" style={{ color: mutedColor }}>
                    {formatDate(comment.createdAt)}
                  </time>
                </div>
                <p className="text-sm leading-relaxed italic" style={{ color: textColor, fontFamily: `"${heading}", Georgia, serif` }}>
                  &ldquo;{comment.message}&rdquo;
                </p>
              </article>
            ))}
          </div>
        )}
      </div>
    </SectionBackgroundWrapper>
  )
}
