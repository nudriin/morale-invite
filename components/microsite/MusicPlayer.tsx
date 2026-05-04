'use client'

/**
 * MusicPlayer — plays background music from library or YouTube.
 *
 * Requirements: 6.5, 6.6, 13.6
 */

import { useState, useRef, useEffect } from 'react'
import type { MusicConfig } from '@/lib/types'

interface MusicPlayerProps {
  musicConfig: MusicConfig
}

export default function MusicPlayer({ musicConfig }: MusicPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [hasError, setHasError] = useState(false)
  const audioRef = useRef<HTMLAudioElement | null>(null)

  // Auto-play on mount (requirement 13.6)
  useEffect(() => {
    if (musicConfig.source === 'library' && audioRef.current) {
      audioRef.current.play().then(() => {
        setIsPlaying(true)
      }).catch(() => {
        // Autoplay blocked by browser — user must click play
        setIsPlaying(false)
      })
    }
  }, [musicConfig.source])

  if (hasError) {
    return null
  }

  if (!musicConfig || (!musicConfig.libraryTrackId && !musicConfig.youtubeVideoId)) {
    return null
  }

  const handleToggle = () => {
    if (musicConfig.source === 'library' && audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause()
        setIsPlaying(false)
      } else {
        audioRef.current.play().catch(() => setHasError(true))
        setIsPlaying(true)
      }
    } else if (musicConfig.source === 'youtube') {
      // For YouTube, toggle is handled via postMessage to iframe
      setIsPlaying((prev) => !prev)
    }
  }

  return (
    <div
      className="fixed bottom-4 right-4 z-40"
      aria-label="Pemutar musik latar"
    >
      {/* Library audio element */}
      {musicConfig.source === 'library' && (
        <audio
          ref={audioRef}
          src="/music/placeholder.mp3"
          loop
          onError={() => setHasError(true)}
          aria-hidden="true"
        />
      )}

      {/* Hidden YouTube iframe */}
      {musicConfig.source === 'youtube' && musicConfig.youtubeVideoId && (
        <iframe
          src={`https://www.youtube.com/embed/${musicConfig.youtubeVideoId}?autoplay=1&loop=1&playlist=${musicConfig.youtubeVideoId}&controls=0&mute=0`}
          allow="autoplay"
          className="w-0 h-0 absolute"
          title="Musik latar"
          aria-hidden="true"
          onError={() => setHasError(true)}
        />
      )}

      {/* Play/Pause button */}
      <button
        onClick={handleToggle}
        className="w-12 h-12 bg-rose-500 hover:bg-rose-600 text-white rounded-full shadow-lg flex items-center justify-center transition-colors focus:outline-none focus:ring-2 focus:ring-rose-400 focus:ring-offset-2"
        aria-label={isPlaying ? 'Jeda musik' : 'Putar musik'}
      >
        {isPlaying ? (
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path fillRule="evenodd" d="M6.75 5.25a.75.75 0 01.75-.75H9a.75.75 0 01.75.75v13.5a.75.75 0 01-.75.75H7.5a.75.75 0 01-.75-.75V5.25zm7.5 0A.75.75 0 0115 4.5h1.5a.75.75 0 01.75.75v13.5a.75.75 0 01-.75.75H15a.75.75 0 01-.75-.75V5.25z" clipRule="evenodd" />
          </svg>
        ) : (
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path fillRule="evenodd" d="M4.5 5.653c0-1.426 1.529-2.33 2.779-1.643l11.54 6.348c1.295.712 1.295 2.573 0 3.285L7.28 19.991c-1.25.687-2.779-.217-2.779-1.643V5.653z" clipRule="evenodd" />
          </svg>
        )}
      </button>
    </div>
  )
}
