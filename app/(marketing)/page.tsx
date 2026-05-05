import Link from 'next/link'
import type { Metadata } from 'next'
import { Link as LinkIcon, ImageIcon, CheckCircle, MessageCircle, Music, Smartphone, Quote } from 'lucide-react'

export const metadata: Metadata = {
  title: 'Undangan Digital Pernikahan | Buat Microsite Undangan Gratis',
  description: 'Buat undangan pernikahan digital berbentuk microsite dengan URL custom. Gratis, mudah, dan elegan. Mulai sekarang!',
  keywords: ['undangan digital', 'undangan pernikahan', 'microsite undangan', 'wedding invitation'],
  openGraph: {
    title: 'Undangan Digital Pernikahan',
    description: 'Buat undangan pernikahan digital berbentuk microsite dengan URL custom.',
    type: 'website',
  },
}

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-cream font-sans">

      {/* ── Navigation ─────────────────────────────────────────────────── */}
      <nav className="border-b border-dmc-163/20 bg-cream/90 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-6 lg:px-8 h-16 flex items-center justify-between">
          <span className="font-serif text-xl font-semibold tracking-wide text-accent-ink">
            Morale Invite
          </span>
          <div className="flex items-center gap-6">
            <Link href="/login" className="text-sm tracking-wide text-accent-mid hover:text-accent-ink transition-colors">
              Masuk
            </Link>
            <Link
              href="/register"
              className="border border-accent-ink bg-accent-ink px-5 py-2 text-xs tracking-widest font-sans uppercase text-cream hover:bg-accent-dark hover:border-accent-dark transition-colors"
              aria-label="Daftar gratis sekarang"
            >
              Daftar Gratis
            </Link>
          </div>
        </div>
      </nav>

      {/* ── Hero ───────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-ivory py-28 px-6 text-center">
        {/* Decorative corner lines */}
        <div className="pointer-events-none absolute inset-8 border border-dmc-163/20 hidden sm:block" aria-hidden="true" />

        <div className="relative max-w-3xl mx-auto">
          <p className="font-sans text-xs tracking-[0.3em] uppercase text-accent mb-6">
            Undangan Pernikahan Digital
          </p>

          <h1 className="font-serif text-5xl sm:text-6xl md:text-7xl font-light text-accent-ink leading-[1.1] tracking-tight">
            Ceritakan Kisah Cinta
            <br />
            <em className="italic text-accent-dark">Anda dengan Elegan</em>
          </h1>

          {/* Ornamental divider */}
          <div className="flex items-center justify-center gap-4 my-8" aria-hidden="true">
            <div className="h-px w-16 bg-accent/30" />
            <div className="h-2 w-2 rotate-45 border border-accent/40" />
            <div className="h-px w-16 bg-accent/30" />
          </div>

          <p className="font-sans text-base text-accent-mid max-w-xl mx-auto leading-relaxed">
            Buat microsite undangan pernikahan dengan URL custom yang mudah diingat.
            Bagikan ke semua tamu dengan satu tautan yang tak terlupakan.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/register"
              className="w-full sm:w-auto bg-accent-ink px-10 py-4 text-xs tracking-[0.2em] uppercase font-sans text-cream hover:bg-accent-dark transition-colors shadow-md"
              aria-label="Mulai buat undangan gratis"
            >
              Mulai Gratis Sekarang
            </Link>
            <Link
              href="/login"
              className="w-full sm:w-auto border border-accent-ink/30 bg-transparent px-10 py-4 text-xs tracking-[0.2em] uppercase font-sans text-accent-ink hover:border-accent-ink hover:bg-accent-light/30 transition-colors"
            >
              Sudah Punya Akun
            </Link>
          </div>
        </div>
      </section>

      {/* ── Stats strip ────────────────────────────────────────────────── */}
      <div className="bg-accent-ink py-10 px-6">
        <div className="max-w-4xl mx-auto grid grid-cols-3 gap-6 text-center">
          {stats.map((s) => (
            <div key={s.label}>
              <div className="font-serif text-3xl sm:text-4xl font-light text-dmc-747">{s.value}</div>
              <div className="font-sans text-xs tracking-widest uppercase text-dmc-503 mt-1">{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Features ───────────────────────────────────────────────────── */}
      <section className="py-24 px-6 bg-cream" aria-labelledby="features-heading">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <p className="font-sans text-xs tracking-[0.3em] uppercase text-accent mb-3">Fitur Unggulan</p>
            <h2 id="features-heading" className="font-serif text-4xl sm:text-5xl font-light text-accent-ink">
              Semua yang Anda Butuhkan
            </h2>
            <div className="flex items-center justify-center gap-3 mt-5" aria-hidden="true">
              <div className="h-px w-12 bg-accent/30" />
              <div className="h-1.5 w-1.5 rounded-full bg-accent/50" />
              <div className="h-px w-12 bg-accent/30" />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-px sm:grid-cols-2 lg:grid-cols-3 border border-dmc-163/15 bg-dmc-163/10">
            {features.map((feature) => (
              <div key={feature.title} className="bg-cream p-8 group hover:bg-ivory transition-colors">
                <div
                  className="mb-5 inline-flex items-center justify-center w-10 h-10 border border-accent/30 text-accent group-hover:bg-accent-light transition-colors"
                  aria-hidden="true"
                >
                  <feature.icon className="h-4 w-4" />
                </div>
                <h3 className="font-serif text-xl font-medium text-accent-ink mb-2">{feature.title}</h3>
                <p className="font-sans text-sm text-accent-mid leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Available Templates ────────────────────────────────────────── */}
      <section className="py-24 px-6 bg-ivory" aria-labelledby="templates-heading">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <p className="font-sans text-xs tracking-[0.3em] uppercase text-accent mb-3">Pilihan Desain</p>
            <h2 id="templates-heading" className="font-serif text-4xl sm:text-5xl font-light text-accent-ink">
              Template Tersedia
            </h2>
            <div className="flex items-center justify-center gap-3 mt-5" aria-hidden="true">
              <div className="h-px w-12 bg-accent/30" />
              <div className="h-1.5 w-1.5 rounded-full bg-accent/50" />
              <div className="h-px w-12 bg-accent/30" />
            </div>
            <p className="font-sans text-sm text-accent-mid mt-6 max-w-2xl mx-auto">
              Jelajahi berbagai pilihan desain undangan digital yang kami sediakan. 
              Setiap template dapat disesuaikan dengan warna, font, dan konten Anda sendiri.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {demoTemplates.map((template) => (
              <div key={template.slug} className="group relative overflow-hidden bg-cream border border-dmc-163/15 transition-transform hover:-translate-y-1">
                <div className="aspect-[4/5] overflow-hidden bg-dmc-163/10 relative">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={template.thumbnail}
                    alt={`Template ${template.title}`}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-accent-ink/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                    <Link
                      href={`/${template.slug}`}
                      className="bg-cream px-6 py-3 font-sans text-xs tracking-widest uppercase text-accent-ink hover:bg-ivory transition-colors"
                      target="_blank"
                    >
                      Lihat Demo
                    </Link>
                  </div>
                </div>
                <div className="p-6 text-center border-t border-dmc-163/15">
                  <h3 className="font-serif text-xl text-accent-ink mb-1">{template.title}</h3>
                  <p className="font-sans text-xs text-accent-mid uppercase tracking-wider">{template.category}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Testimonials ───────────────────────────────────────────────── */}
      <section className="py-24 px-6 bg-cream" aria-labelledby="testimonials-heading">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <p className="font-sans text-xs tracking-[0.3em] uppercase text-accent mb-3">Kata Mereka</p>
            <h2 id="testimonials-heading" className="font-serif text-4xl sm:text-5xl font-light text-accent-ink">
              Pasangan Berbahagia
            </h2>
            <div className="flex items-center justify-center gap-3 mt-5" aria-hidden="true">
              <div className="h-px w-12 bg-accent/30" />
              <div className="h-1.5 w-1.5 rounded-full bg-accent/50" />
              <div className="h-px w-12 bg-accent/30" />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {testimonials.map((t) => (
              <figure key={t.name} className="bg-cream border border-dmc-163/15 p-8 flex flex-col">
                <Quote className="h-6 w-6 text-accent/30 mb-4 flex-shrink-0" aria-hidden="true" />
                <blockquote className="font-serif text-lg font-light italic text-accent-ink leading-relaxed flex-1">
                  &ldquo;{t.quote}&rdquo;
                </blockquote>
                <figcaption className="mt-6 pt-6 border-t border-dmc-163/15">
                  <p className="font-sans text-sm font-semibold tracking-wide text-accent-ink">{t.name}</p>
                  <p className="font-sans text-xs text-accent mt-0.5">{t.event}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* ── Pricing ────────────────────────────────────────────────────── */}
      <section className="py-24 px-6 bg-cream" aria-labelledby="pricing-heading">
        <div className="max-w-2xl mx-auto text-center">
          <p className="font-sans text-xs tracking-[0.3em] uppercase text-accent mb-3">Harga</p>
          <h2 id="pricing-heading" className="font-serif text-4xl sm:text-5xl font-light text-accent-ink mb-4">
            Mulai Tanpa Biaya
          </h2>
          <p className="font-sans text-sm text-accent-mid mb-12">Gratis selamanya. Tanpa kartu kredit.</p>

          <div className="border border-dmc-163/30 bg-ivory p-10 relative">
            {/* Corner ornaments */}
            <div className="absolute top-3 left-3 w-4 h-4 border-t border-l border-accent/40" aria-hidden="true" />
            <div className="absolute top-3 right-3 w-4 h-4 border-t border-r border-accent/40" aria-hidden="true" />
            <div className="absolute bottom-3 left-3 w-4 h-4 border-b border-l border-accent/40" aria-hidden="true" />
            <div className="absolute bottom-3 right-3 w-4 h-4 border-b border-r border-accent/40" aria-hidden="true" />

            <p className="font-sans text-xs tracking-[0.25em] uppercase text-accent mb-4">Paket Gratis</p>
            <div className="font-serif text-6xl font-light text-accent-ink mb-1">Rp 0</div>
            <p className="font-sans text-xs text-accent-mid mb-10 tracking-wide">Selamanya gratis</p>

            <ul className="space-y-3 text-left mb-10 max-w-xs mx-auto">
              {freePlanFeatures.map((item) => (
                <li key={item} className="flex items-center gap-3 font-sans text-sm text-accent-ink">
                  <CheckCircle className="h-4 w-4 text-accent flex-shrink-0" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>

            <Link
              href="/register"
              className="inline-block bg-accent-ink px-12 py-3.5 text-xs tracking-[0.2em] uppercase font-sans text-cream hover:bg-accent-dark transition-colors"
              aria-label="Daftar dengan paket gratis"
            >
              Mulai Gratis
            </Link>
          </div>
        </div>
      </section>

      {/* ── CTA Banner ─────────────────────────────────────────────────── */}
      <section className="py-20 px-6 bg-accent-ink text-center">
        <div className="max-w-2xl mx-auto">
          <p className="font-sans text-xs tracking-[0.3em] uppercase text-dmc-503 mb-4">Mulai Sekarang</p>
          <h2 className="font-serif text-4xl sm:text-5xl font-light text-dmc-747 leading-tight mb-6">
            Wujudkan Undangan Impian Anda
          </h2>
          <p className="font-sans text-sm text-dmc-503 mb-10 leading-relaxed">
            Bergabunglah dengan ribuan pasangan yang telah mempercayakan undangan digital mereka kepada kami.
          </p>
          <Link
            href="/register"
            className="inline-block border border-dmc-503 bg-transparent px-12 py-4 text-xs tracking-[0.25em] uppercase font-sans text-dmc-747 hover:bg-dmc-561/40 transition-colors"
          >
            Buat Undangan Sekarang
          </Link>
        </div>
      </section>

      {/* ── Footer ─────────────────────────────────────────────────────── */}
      <footer className="py-10 px-6 bg-cream border-t border-dmc-163/15">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <span className="font-serif text-base font-semibold tracking-wide text-accent-ink">
            Morale Invite
          </span>
          <nav className="flex items-center gap-6" aria-label="Footer navigation">
            <Link href="/register" className="font-sans text-xs tracking-widest uppercase text-accent-mid hover:text-accent-ink transition-colors">
              Daftar
            </Link>
            <Link href="/login" className="font-sans text-xs tracking-widest uppercase text-accent-mid hover:text-accent-ink transition-colors">
              Masuk
            </Link>
          </nav>
          <p className="font-sans text-xs text-accent-mid/60">
            &copy; {new Date().getFullYear()} Morale Invite. Hak cipta dilindungi.
          </p>
        </div>
      </footer>

    </main>
  )
}

// ---------------------------------------------------------------------------
// Data
// ---------------------------------------------------------------------------

const stats = [
  { value: '500+', label: 'Pasangan Bahagia' },
  { value: '1.200+', label: 'Undangan Dibuat' },
  { value: '98%',  label: 'Kepuasan Tamu' },
]

const features = [
  { icon: LinkIcon,       title: 'URL Custom',         description: 'Buat URL unik yang mudah diingat untuk undangan Anda, seperti domain.com/nama-anda.' },
  { icon: ImageIcon,      title: 'Galeri Foto & Video', description: 'Unggah foto kenangan dan embed video YouTube untuk mempercantik undangan.' },
  { icon: CheckCircle,    title: 'RSVP Online',         description: 'Tamu dapat mengkonfirmasi kehadiran langsung dari undangan digital Anda.' },
  { icon: MessageCircle,  title: 'Ucapan & Doa',        description: 'Tamu dapat meninggalkan ucapan dan doa yang bisa Anda kenang selamanya.' },
  { icon: Music,          title: 'Musik Latar',         description: 'Pilih musik dari perpustakaan kami atau gunakan video YouTube sebagai musik latar.' },
  { icon: Smartphone,     title: 'Responsif',           description: 'Tampil sempurna di semua perangkat — desktop, tablet, maupun smartphone.' },
]

const testimonials = [
  {
    quote: 'Undangan digitalnya sangat elegan dan mudah dibagikan. Semua tamu kami terkesan dengan tampilannya yang cantik dan profesional.',
    name: 'Anisa & Reza',
    event: 'Pernikahan, Maret 2025',
  },
  {
    quote: 'Prosesnya sangat mudah dan hasilnya luar biasa. Kami bisa menambahkan foto, musik, dan cerita cinta kami dalam satu halaman yang indah.',
    name: 'Dewi & Fajar',
    event: 'Pernikahan, Januari 2025',
  },
  {
    quote: 'Fitur RSVP online sangat membantu kami mengelola tamu. Tidak perlu lagi repot menghitung konfirmasi satu per satu.',
    name: 'Sari & Budi',
    event: 'Pernikahan, April 2025',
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

const demoTemplates = [
  { slug: 'demo-elegan', title: 'Elegan', category: 'Classic', thumbnail: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=800&q=80' },
  { slug: 'demo-rustic', title: 'Rustic', category: 'Modern', thumbnail: 'https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?auto=format&fit=crop&w=800&q=80' },
  { slug: 'demo-floral', title: 'Floral', category: 'Romantic', thumbnail: 'https://images.unsplash.com/photo-1456455110432-8417e25fb8ea?auto=format&fit=crop&w=800&q=80' },
  { slug: 'demo-minimalist', title: 'Minimalist', category: 'Modern', thumbnail: 'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=800&q=80' },
  { slug: 'demo-dark', title: 'Dark Elegance', category: 'Premium', thumbnail: 'https://images.unsplash.com/photo-1515934751635-c81c6bc9a2d8?auto=format&fit=crop&w=800&q=80' },
  { slug: 'demo-ocean', title: 'Ocean Breeze', category: 'Tropical', thumbnail: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80' },
]
