import Link from 'next/link'
import type { Metadata } from 'next'

// ---------------------------------------------------------------------------
// SEO Metadata — Task 57
// Requirement 17.6
// ---------------------------------------------------------------------------

export const metadata: Metadata = {
  title: 'Undangan Digital Pernikahan | Buat Microsite Undangan Gratis',
  description:
    'Buat undangan pernikahan digital berbentuk microsite dengan URL custom. Gratis, mudah, dan elegan. Mulai sekarang!',
  keywords: ['undangan digital', 'undangan pernikahan', 'microsite undangan', 'wedding invitation'],
  openGraph: {
    title: 'Undangan Digital Pernikahan',
    description: 'Buat undangan pernikahan digital berbentuk microsite dengan URL custom.',
    type: 'website',
  },
}

// ---------------------------------------------------------------------------
// Landing Page — Task 56
// Requirements: 17.1, 17.2, 17.3, 17.4, 17.5
// ---------------------------------------------------------------------------

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="border-b border-gray-100 bg-white/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <span className="text-lg font-bold text-rose-600">WeddingInvite</span>
          <div className="flex items-center gap-4">
            <Link
              href="/login"
              className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors"
            >
              Masuk
            </Link>
            {/* Registration CTA — Task 58, Requirement 17.3 */}
            <Link
              href="/register"
              className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-700 transition-colors"
              aria-label="Daftar gratis sekarang"
            >
              Daftar Gratis
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero section */}
      <section className="py-20 px-4 text-center bg-gradient-to-b from-rose-50 to-white">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-gray-900 leading-tight">
            Undangan Pernikahan{' '}
            <span className="text-rose-600">Digital</span>{' '}
            yang Elegan
          </h1>
          <p className="mt-6 text-lg text-gray-600 max-w-2xl mx-auto">
            Buat microsite undangan pernikahan dengan URL custom yang mudah diingat.
            Bagikan ke semua tamu dengan satu tautan.
          </p>
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            {/* Primary CTA — Requirement 17.3, 17.4 */}
            <Link
              href="/register"
              className="w-full sm:w-auto rounded-xl bg-rose-600 px-8 py-4 text-base font-semibold text-white hover:bg-rose-700 transition-colors shadow-lg shadow-rose-200"
              aria-label="Mulai buat undangan gratis"
            >
              Mulai Gratis Sekarang
            </Link>
            <Link
              href="/login"
              className="w-full sm:w-auto rounded-xl border border-gray-300 bg-white px-8 py-4 text-base font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Sudah punya akun? Masuk
            </Link>
          </div>
        </div>
      </section>

      {/* Features section — Requirement 17.2 */}
      <section className="py-20 px-4 bg-white" aria-labelledby="features-heading">
        <div className="max-w-6xl mx-auto">
          <h2 id="features-heading" className="text-3xl font-bold text-center text-gray-900 mb-12">
            Semua yang Anda Butuhkan
          </h2>
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <div key={feature.title} className="rounded-2xl border border-gray-100 bg-gray-50 p-6">
                <div className="text-3xl mb-4" aria-hidden="true">{feature.icon}</div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{feature.title}</h3>
                <p className="text-sm text-gray-600 leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing section — Requirement 17.5 */}
      <section className="py-20 px-4 bg-rose-50" aria-labelledby="pricing-heading">
        <div className="max-w-3xl mx-auto text-center">
          <h2 id="pricing-heading" className="text-3xl font-bold text-gray-900 mb-4">
            Harga yang Terjangkau
          </h2>
          <p className="text-gray-600 mb-10">Mulai gratis, tanpa kartu kredit.</p>

          <div className="rounded-2xl border-2 border-rose-200 bg-white p-8 shadow-lg">
            <div className="inline-flex items-center rounded-full bg-rose-100 px-3 py-1 text-sm font-medium text-rose-700 mb-4">
              Paket Gratis
            </div>
            <div className="text-5xl font-bold text-gray-900 mb-2">Rp 0</div>
            <p className="text-gray-500 mb-8">Selamanya gratis</p>

            <ul className="space-y-3 text-left mb-8">
              {freePlanFeatures.map((item) => (
                <li key={item} className="flex items-center gap-3 text-sm text-gray-700">
                  <svg className="h-5 w-5 text-green-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  {item}
                </li>
              ))}
            </ul>

            {/* CTA — Requirement 17.3, 17.4 */}
            <Link
              href="/register"
              className="block w-full rounded-xl bg-rose-600 px-6 py-3 text-center text-base font-semibold text-white hover:bg-rose-700 transition-colors"
              aria-label="Daftar dengan paket gratis"
            >
              Mulai Gratis
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-10 px-4 bg-white border-t border-gray-100">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <span className="text-sm font-bold text-rose-600">WeddingInvite</span>
          <nav className="flex items-center gap-6" aria-label="Footer navigation">
            <Link href="/register" className="text-sm text-gray-500 hover:text-gray-700 transition-colors">
              Daftar
            </Link>
            <Link href="/login" className="text-sm text-gray-500 hover:text-gray-700 transition-colors">
              Masuk
            </Link>
          </nav>
          <p className="text-xs text-gray-400">
            &copy; {new Date().getFullYear()} WeddingInvite. Hak cipta dilindungi.
          </p>
        </div>
      </footer>
    </main>
  )
}

// ---------------------------------------------------------------------------
// Data
// ---------------------------------------------------------------------------

const features = [
  {
    icon: '🔗',
    title: 'URL Custom',
    description: 'Buat URL unik yang mudah diingat untuk undangan Anda, seperti domain.com/nama-anda.',
  },
  {
    icon: '📸',
    title: 'Galeri Foto & Video',
    description: 'Unggah foto kenangan dan embed video YouTube untuk mempercantik undangan.',
  },
  {
    icon: '💌',
    title: 'RSVP Online',
    description: 'Tamu dapat mengkonfirmasi kehadiran langsung dari undangan digital Anda.',
  },
  {
    icon: '💬',
    title: 'Ucapan & Doa',
    description: 'Tamu dapat meninggalkan ucapan dan doa yang bisa Anda kenang selamanya.',
  },
  {
    icon: '🎵',
    title: 'Musik Latar',
    description: 'Pilih musik dari perpustakaan kami atau gunakan video YouTube sebagai musik latar.',
  },
  {
    icon: '📱',
    title: 'Responsif',
    description: 'Tampil sempurna di semua perangkat — desktop, tablet, maupun smartphone.',
  },
]

const freePlanFeatures = [
  '1 undangan digital',
  'URL custom (slug)',
  'Galeri foto & video',
  'RSVP online',
  'Ucapan & doa tamu',
  'Musik latar',
  '1 tema gratis',
  'Tanpa batas waktu',
]
