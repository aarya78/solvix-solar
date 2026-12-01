import { Play } from 'lucide-react'
import { useRef, useState } from 'react'
import { Picture } from '@/components/common/Picture'
import { Reveal } from '@/components/common/Reveal'
import { SectionHeading } from '@/components/common/SectionHeading'

const POSTER = '/assets/optimized/video_hybrid-poster.jpg'
const FILM = '/assets/solvix_film.mp4'

export function FilmSection() {
  const [playing, setPlaying] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)

  const start = () => {
    setPlaying(true)
    // The element already exists; just start it and show the native controls.
    void videoRef.current?.play().catch(() => {})
  }

  return (
    <section
      id="film"
      className="section-y relative scroll-mt-[76px] overflow-hidden bg-ink text-[#C9D5E6]"
    >
      {/* Brand-coloured grid backdrop, anchored bottom-right behind the film. */}
      <Picture
        name="bg_dark_grid"
        alt=""
        className="pointer-events-none absolute inset-0 size-full opacity-60"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,var(--ink)_0%,rgba(10,27,51,0.75)_55%,rgba(10,27,51,0.45)_100%)]"
        aria-hidden="true"
      />

      <div className="wrap relative">
        <SectionHeading
          eyebrow="Watch"
          title={['Solvix ', 'in 30 seconds.']}
          lede="Solar, storage, wind, electrical and lighting — one partner from survey to lifetime service."
          dark
        />

        <Reveal>
          <div className="relative overflow-hidden rounded-xl bg-black shadow-[0_30px_60px_rgba(0,0,0,0.45)]">
            <video
              ref={videoRef}
              controls={playing}
              playsInline
              preload="none"
              poster={POSTER}
              // Scaled slightly past the frame so the generator watermark in the
              // bottom-right corner is cropped by the rounded container.
              className="block aspect-video w-full scale-[1.05] bg-black"
            >
              <source src={FILM} type="video/mp4" />
              Your browser can&apos;t play this video.
            </video>

            {!playing && (
              <button
                type="button"
                onClick={start}
                aria-label="Play the Solvix film"
                className="group absolute inset-0 grid cursor-pointer place-items-center bg-ink/25 transition-colors hover:bg-ink/10"
              >
                <span className="grid size-20 place-items-center rounded-full bg-white/95 text-ink shadow-[0_12px_30px_rgba(0,0,0,0.35)] transition-transform duration-300 group-hover:scale-110 sm:size-24">
                  <Play className="ml-1 size-8 fill-current sm:size-9" aria-hidden="true" />
                </span>
              </button>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  )
}
