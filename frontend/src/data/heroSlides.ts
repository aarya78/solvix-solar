export type HeroSlide = {
  id: string
  eyebrow: string
  /** Headline split as [plain, emphasised] so the bold half can be styled. */
  heading: [string, string]
  body: string
  cta: { label: string; href: string }
  /** Secondary energy journey link, only on the opening slide. */
  secondary?: { label: string; href: string }
  /** Where the scroll marker rests on this clip, in % from the left and top. */
  focus?: [number, number]
  video: { mp4: string; webm: string; poster: string }
}

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'group',
    focus: [72, 40],
    eyebrow: 'Solvix Group',
    heading: ['Powering tomorrow, ', 'sustainably.'],
    body: 'Solar, wind, battery storage, electrical infrastructure, smart lighting, tyre-recovered materials and industrial automation — engineered in Chhattisgarh, backed by published research.',
    cta: { label: 'Explore our businesses', href: '#businesses' },
    video: {
      mp4: '/assets/optimized/hero_sunrise.mp4',
      webm: '/assets/optimized/hero_sunrise.webm',
      poster: '/assets/optimized/hero_sunrise-poster.jpg',
    },
  },
  {
    id: 'solar',
    focus: [62, 58],
    eyebrow: 'Solvix Solar',
    heading: ['From rooftop ', 'to megawatt.'],
    body: 'Full solar EPC with PM Surya Ghar subsidy support and lifetime O&M.',
    cta: { label: 'Calculate your savings', href: '/tools' },
    video: {
      mp4: '/assets/optimized/video_solar.mp4',
      webm: '/assets/optimized/video_solar.webm',
      poster: '/assets/optimized/video_solar-poster.jpg',
    },
  },
  {
    id: 'storage',
    focus: [40, 62],
    eyebrow: 'Solvix Energy Storage',
    heading: ['Store the sun. ', 'Use it after dark.'],
    body: 'Battery energy storage (BESS) for homes, industry and solar parks — sized with our own battery-cooling research.',
    cta: { label: 'Size your battery', href: '/tools' },
    video: {
      mp4: '/assets/optimized/video_bess.mp4',
      webm: '/assets/optimized/video_bess.webm',
      poster: '/assets/optimized/video_bess-poster.jpg',
    },
  },
  {
    id: 'wind',
    focus: [30, 42],
    eyebrow: 'Solvix Wind',
    heading: ['Clean power, ', 'day and night.'],
    body: 'Solar–wind hybrid systems with battery storage that replace diesel generators.',
    cta: { label: 'Know more', href: '#businesses' },
    video: {
      mp4: '/assets/optimized/video_wind.mp4',
      webm: '/assets/optimized/video_wind.webm',
      poster: '/assets/optimized/video_wind-poster.jpg',
    },
  },
  {
    id: 'electronics',
    focus: [55, 48],
    eyebrow: 'Solvix Electronics',
    heading: ['Lighting up ', 'cities and highways.'],
    body: 'LED and solar street lights, high masts and flood lighting across Chhattisgarh.',
    cta: { label: 'Know more', href: '#businesses' },
    video: {
      mp4: '/assets/optimized/video_night.mp4',
      webm: '/assets/optimized/video_night.webm',
      poster: '/assets/optimized/video_night-poster.jpg',
    },
  },
]

/** Milliseconds each slide stays on screen before advancing. */
export const HERO_SLIDE_DURATION = 8000
