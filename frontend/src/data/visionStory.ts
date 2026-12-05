import source from '../../../2026-12-01_solvix-vision-story.html?raw'

// Keep the supplied illustration and chapter copy in one source of truth.
const document = new DOMParser().parseFromString(source, 'text/html')
const illustration = document.querySelector('svg')!
illustration.querySelector('.svj-badges')?.remove()
illustration.setAttribute('aria-hidden', 'true')
illustration.setAttribute('preserveAspectRatio', 'xMidYMid slice')
illustration.removeAttribute('role')
export const visionIllustration = illustration.outerHTML

const anchors = [
  { x: 14, y: 66, label: 'Generate' },
  { x: 36, y: 65, label: 'Store' },
  { x: 53, y: 51, label: 'Deliver' },
  { x: 69, y: 64, label: 'Protect' },
  { x: 94, y: 49, label: 'Design' },
  { x: 86, y: 31, label: 'Monitor' },
  { x: 9, y: 92, label: 'Support' },
  { x: 50, y: 45, label: 'Our promise' },
]

export const visionSteps = Array.from(document.querySelectorAll('.svj-ch'), (chapter, index) => ({
  id: index + 1,
  title: chapter.querySelector('h3')!.textContent!,
  vision: chapter.querySelector('.svj-vis b')?.textContent ?? 'When the sun sets, the lights stay on.',
  description: chapter.querySelector('.d')!.textContent!,
  services: Array.from(chapter.querySelectorAll('li'), item => item.textContent!),
  ...anchors[index]!,
}))
