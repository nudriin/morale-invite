'use client'

/**
 * CommentsSection — allows guests to submit and view comments/wishes.
 *
 * Requirements: 7.1, 7.2, 7.3, 7.4, 7.5, 7.6
 */

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { Invitation, Comment } from '@/lib/types'

interface CommentsSectionProps {
  invitation: Invitation
}

interface CommentFormState {
  guestName: string
  message: string
}

const initialFormState: CommentFormState = {
  guestName: '',
  message: '',
}

export default function CommentsSection({ invitation }: CommentsSectionProps) {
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

  return (
    <section
      className="py-16 px-4 bg-white"
      aria-label="Ucapan dan doa"
    >
      <div className="max-w-2xl mx-auto">
        <h2 className="text-3xl font-bold text-center text-gray-800 mb-2">
          Ucapan &amp; Doa
        </h2>

        {/* Comment count */}
        {invitation.commentsPublic && (
          <p className="text-center text-sm text-gray-500 mb-8">
            {comments.length} ucapan
          </p>
        )}

        {/* Comment form */}
        {submitSuccess ? (
          <div className="bg-green-50 border border-green-200 rounded-xl p-6 text-center mb-8">
            <p className="text-green-700 font-medium">
              Ucapan Anda telah berhasil dikirim. Terima kasih!
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-4 mb-10">
            {/* Guest name */}
            <div>
              <label
                htmlFor="comment-guest-name"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Nama <span className="text-red-500" aria-hidden="true">*</span>
              </label>
              <input
                id="comment-guest-name"
                type="text"
                value={form.guestName}
                onChange={(e) => setForm((f) => ({ ...f, guestName: e.target.value }))}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-rose-400"
                placeholder="Nama Anda"
                aria-required="true"
                aria-describedby={errors.guestName ? 'comment-name-error' : undefined}
              />
              {errors.guestName && (
                <p id="comment-name-error" className="mt-1 text-xs text-red-500" role="alert">
                  {errors.guestName}
                </p>
              )}
            </div>

            {/* Message */}
            <div>
              <label
                htmlFor="comment-message"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Ucapan &amp; Doa <span className="text-red-500" aria-hidden="true">*</span>
              </label>
              <textarea
                id="comment-message"
                value={form.message}
                onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                rows={3}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-rose-400 resize-none"
                placeholder="Tulis ucapan dan doa untuk pengantin..."
                aria-required="true"
                aria-describedby={errors.message ? 'comment-message-error' : undefined}
              />
              {errors.message && (
                <p id="comment-message-error" className="mt-1 text-xs text-red-500" role="alert">
                  {errors.message}
                </p>
              )}
            </div>

            {submitError && (
              <p className="text-sm text-red-500" role="alert">
                {submitError}
              </p>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-rose-500 hover:bg-rose-600 disabled:bg-rose-300 text-white font-medium py-3 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-rose-400 focus:ring-offset-2"
            >
              {isSubmitting ? 'Mengirim...' : 'Kirim Ucapan'}
            </button>
          </form>
        )}

        {/* Comments list */}
        {invitation.commentsPublic && (
          <div className="space-y-4">
            {isLoadingComments && (
              <p className="text-center text-gray-400 text-sm">Memuat ucapan...</p>
            )}

            {!isLoadingComments && comments.length === 0 && (
              <p className="text-center text-gray-400 text-sm">
                Belum ada ucapan. Jadilah yang pertama!
              </p>
            )}

            {comments.map((comment) => (
              <article
                key={comment.id}
                className="bg-gray-50 rounded-xl p-4 border border-gray-100"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-gray-800 text-sm">
                    {comment.guestName}
                  </span>
                  <time
                    dateTime={comment.createdAt}
                    className="text-xs text-gray-400"
                  >
                    {formatDate(comment.createdAt)}
                  </time>
                </div>
                <p className="text-gray-600 text-sm leading-relaxed">{comment.message}</p>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
