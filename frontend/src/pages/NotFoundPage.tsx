import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'

export default function NotFoundPage() {
  return (
    <main className="grid min-h-dvh place-items-center bg-soft px-6 text-center">
      <div>
        <p className="font-display text-sm font-semibold tracking-[0.16em] text-sub uppercase">
          Error 404
        </p>
        <h1 className="mt-4 font-display text-5xl font-light text-ink">
          That page isn&apos;t <b className="font-bold">here.</b>
        </h1>
        <div className="mx-auto mt-6 h-[3px] w-14 rounded-sm bg-brand-gradient" />
        <p className="mt-6 text-sub">
          The link may be old, or the page may have moved.
        </p>
        <Button asChild className="mt-8 rounded-full px-7">
          <Link to="/">Back to Solvix Group</Link>
        </Button>
      </div>
    </main>
  )
}
