import { cmsValue } from '@/lib/cms'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'

export default function NotFoundPage() {
  return (
    <main className="grid min-h-dvh place-items-center bg-soft px-6 text-center">
      <div>
        <p className="font-display text-sm font-semibold tracking-[0.16em] text-sub uppercase">
          {cmsValue("notFound.page", "text_Error_404", "Error 404")}</p>
        <h1 className="mt-4 font-display text-5xl font-light text-ink">
          {cmsValue("notFound.page", "text_That_page_isnt", "That page isn't ")}<b className="font-bold">{cmsValue("notFound.page", "text_here", "here.")}</b>
        </h1>
        <div className="mx-auto mt-6 h-[3px] w-14 rounded-sm bg-brand-gradient" />
        <p className="mt-6 text-sub">
          {cmsValue("notFound.page", "text_The_link_may_be_old", "The link may be old, or the page may have moved.")}</p>
        <Button asChild className="mt-8 rounded-full px-7">
          <Link to={cmsValue("notFound.page", "to_copy", "/")}>{cmsValue("notFound.page", "text_Back_to_Solvix_Group", "Back to Solvix Group")}</Link>
        </Button>
      </div>
    </main>
  )
}
