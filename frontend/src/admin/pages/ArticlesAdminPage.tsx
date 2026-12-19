import { useState, type FormEvent } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { categoryName } from '@/lib/articles'
import { NEWS_TOPICS } from '@/lib/news'
import { Counter, MarkdownPreview, SeoPreview, slugify } from './ArticleFormParts'
import { ListView, type Column } from '../ListView'
import { adminApi, AdminApiError, type AdminArticle, type ArticleInput } from '../api'
import { formatDate } from '../format'

function errorText(error: unknown) {
  if (error instanceof AdminApiError) {
    return error.fields[0] ? `${error.fields[0].field}: ${error.fields[0].message}` : error.message
  }
  return 'Could not save the article.'
}

/** Create (no article) or edit (an article). The form is mounted only while the dialog is open. */
function ArticleForm({ article, onDone }: { article?: AdminArticle; onDone: () => void }) {
  const queryClient = useQueryClient()
  const [title, setTitle] = useState(article?.title ?? '')
  const [description, setDescription] = useState(article?.description ?? '')
  const [category, setCategory] = useState(article?.category ?? NEWS_TOPICS[0].id)
  const [imageUrl, setImageUrl] = useState(article?.imageUrl ?? '')
  const [imageAlt, setImageAlt] = useState(article?.imageAlt ?? '')
  const [sourceUrl, setSourceUrl] = useState(article?.sourceUrl ?? '')
  const [published, setPublished] = useState(article?.published ?? false)
  const [slug, setSlug] = useState(article?.slug ?? '')
  // The slug follows the title until someone edits it by hand (or the article already has one).
  const [slugTouched, setSlugTouched] = useState(Boolean(article?.slug))
  const [slugError, setSlugError] = useState('')
  const [body, setBody] = useState(article?.body ?? '')
  const [preview, setPreview] = useState(false)
  const [seoTitle, setSeoTitle] = useState(article?.seoTitle ?? '')
  const [seoDescription, setSeoDescription] = useState(article?.seoDescription ?? '')
  const [primaryKeyword, setPrimaryKeyword] = useState(article?.primaryKeyword ?? '')
  const [secondaryKeywords, setSecondaryKeywords] = useState((article?.secondaryKeywords ?? []).join(', '))
  const [tags, setTags] = useState((article?.tags ?? []).join(', '))
  const [faqs, setFaqs] = useState(article?.faqs ?? [])
  const [sources, setSources] = useState(article?.sources ?? [])
  const [ctaLabel, setCtaLabel] = useState(article?.cta?.label ?? '')
  const [ctaHref, setCtaHref] = useState(article?.cta?.href ?? '/contact')
  const [contentKind, setContentKind] = useState<'education' | 'company-news'>(article?.contentKind ?? 'education')

  const list = (value: string) => value.split(',').map((v) => v.trim()).filter(Boolean)
  const save = useMutation({
    mutationFn: (input: ArticleInput) => (article ? adminApi.updateArticle(article.id, input) : adminApi.createArticle(input)),
    onSuccess: () => {
      toast.success(article ? 'Article updated.' : 'Article saved.')
      void queryClient.invalidateQueries({ queryKey: ['admin', 'articles'] })
      onDone()
    },
    onError: (error) => {
      if (error instanceof AdminApiError && error.status === 409) setSlugError(error.message)
      toast.error(errorText(error))
    },
  })

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSlugError('')
    save.mutate({
      title, description, category, imageUrl, sourceUrl: sourceUrl || '', published,
      slug, body, seoTitle, seoDescription, primaryKeyword, imageAlt, contentKind,
      secondaryKeywords: list(secondaryKeywords), tags: list(tags),
      faqs: faqs.filter((f) => f.question.trim() && f.answer.trim()),
      sources: sources.filter((s) => s.title.trim() && s.url.trim()),
      cta: ctaLabel.trim() ? { label: ctaLabel.trim(), href: ctaHref.trim() || '/contact' } : null,
    })
  }

  const field = 'flex flex-col gap-2'
  return (
    <form className="flex flex-col gap-4" onSubmit={submit}>
      <div className={field}>
        <Label htmlFor="article-title">Title</Label>
        <Input id="article-title" required maxLength={200} value={title} onChange={(event) => {
          setTitle(event.target.value)
          if (!slugTouched) setSlug(slugify(event.target.value))
        }} />
      </div>
      <div className={field}>
        <Label htmlFor="article-slug">Web address (slug)</Label>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <span className="shrink-0">/news/</span>
          <Input id="article-slug" maxLength={100} aria-invalid={Boolean(slugError)} value={slug} onChange={(event) => { setSlugTouched(true); setSlug(slugify(event.target.value)); setSlugError('') }} />
        </div>
        {slugError ? <p role="alert" className="text-sm text-red-600">{slugError}</p>
          : <p className="text-xs text-muted-foreground">Generated from the title; edit if needed. Leave empty for a simple card without its own page. Changing the slug of a published article changes its URL.</p>}
      </div>
      <div className={field}>
        <Label htmlFor="article-description">Excerpt</Label>
        <Textarea id="article-description" required maxLength={500} value={description} onChange={(event) => setDescription(event.target.value)} />
        <span className="text-xs text-muted-foreground">{description.length} / 500. Shown on cards and as the article introduction.</span>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className={field}>
          <Label>Category</Label>
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger aria-label="Category"><SelectValue /></SelectTrigger>
            <SelectContent>
              {NEWS_TOPICS.map((topic) => <SelectItem key={topic.id} value={topic.id}>{topic.name}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className={field}>
          <Label>Content type</Label>
          <Select value={contentKind} onValueChange={(v) => setContentKind(v as 'education' | 'company-news')}>
            <SelectTrigger aria-label="Content type"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="education">Industry education</SelectItem>
              <SelectItem value="company-news">Solvix company news</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className={field}>
        <Label htmlFor="article-tags">Tags (comma separated)</Label>
        <Input id="article-tags" value={tags} onChange={(event) => setTags(event.target.value)} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className={field}>
          <Label htmlFor="article-image">Featured image (site path or https address)</Label>
          <Input id="article-image" required maxLength={500} placeholder="/assets/solar1.jpg" value={imageUrl} onChange={(event) => setImageUrl(event.target.value)} />
        </div>
        <div className={field}>
          <Label htmlFor="article-alt">Image alt text</Label>
          <Input id="article-alt" maxLength={200} value={imageAlt} onChange={(event) => setImageAlt(event.target.value)} />
          <span className="text-xs text-muted-foreground">Describe what is visible. Say "illustration" for drawings.</span>
        </div>
      </div>

      <div className={field}>
        <div className="flex items-center justify-between">
          <Label htmlFor="article-body">Article body (Markdown)</Label>
          <div role="tablist" aria-label="Editor mode" className="flex gap-1">
            <Button type="button" size="sm" variant={preview ? 'outline' : 'default'} role="tab" aria-selected={!preview} onClick={() => setPreview(false)}>Write</Button>
            <Button type="button" size="sm" variant={preview ? 'default' : 'outline'} role="tab" aria-selected={preview} onClick={() => setPreview(true)}>Preview</Button>
          </div>
        </div>
        {preview ? <MarkdownPreview value={body} /> : (
          <Textarea id="article-body" className="min-h-[260px] font-mono text-[13px]" value={body} onChange={(event) => setBody(event.target.value)} />
        )}
        <span className="text-xs text-muted-foreground">Use ## for sections and ### for sub-sections (the page title is the H1). Supports lists, **bold**, *italic* and [links](/contact). Raw HTML is not allowed.</span>
      </div>

      <fieldset className="flex flex-col gap-3 rounded-md border p-3">
        <legend className="px-1 text-sm font-semibold">Search appearance</legend>
        <div className={field}>
          <Label htmlFor="article-seo-title">SEO title</Label>
          <Input id="article-seo-title" maxLength={70} value={seoTitle} onChange={(event) => setSeoTitle(event.target.value)} />
          <Counter value={seoTitle} max={70} recommended={60} />
        </div>
        <div className={field}>
          <Label htmlFor="article-seo-description">Meta description</Label>
          <Textarea id="article-seo-description" maxLength={170} value={seoDescription} onChange={(event) => setSeoDescription(event.target.value)} />
          <Counter value={seoDescription} max={170} recommended={160} />
        </div>
        <SeoPreview title={seoTitle || title} description={seoDescription || description} slug={slug} />
        <div className="grid gap-3 sm:grid-cols-2">
          <div className={field}>
            <Label htmlFor="article-keyword">Primary keyword</Label>
            <Input id="article-keyword" maxLength={100} value={primaryKeyword} onChange={(event) => setPrimaryKeyword(event.target.value)} />
          </div>
          <div className={field}>
            <Label htmlFor="article-keywords">Secondary keywords (comma separated)</Label>
            <Input id="article-keywords" value={secondaryKeywords} onChange={(event) => setSecondaryKeywords(event.target.value)} />
          </div>
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-3 rounded-md border p-3">
        <legend className="px-1 text-sm font-semibold">FAQs</legend>
        {faqs.map((faq, i) => (
          <div key={i} className="flex flex-col gap-2 rounded-md bg-muted/40 p-2">
            <Input aria-label={`FAQ ${i + 1} question`} placeholder="Question" maxLength={200} value={faq.question} onChange={(e) => setFaqs(faqs.map((f, j) => (j === i ? { ...f, question: e.target.value } : f)))} />
            <Textarea aria-label={`FAQ ${i + 1} answer`} placeholder="Answer" maxLength={1500} value={faq.answer} onChange={(e) => setFaqs(faqs.map((f, j) => (j === i ? { ...f, answer: e.target.value } : f)))} />
            <Button type="button" variant="outline" size="sm" className="self-start" onClick={() => setFaqs(faqs.filter((_, j) => j !== i))}>Remove FAQ</Button>
          </div>
        ))}
        <Button type="button" variant="outline" size="sm" className="self-start" disabled={faqs.length >= 12} onClick={() => setFaqs([...faqs, { question: '', answer: '' }])}>Add FAQ</Button>
      </fieldset>

      <fieldset className="flex flex-col gap-3 rounded-md border p-3">
        <legend className="px-1 text-sm font-semibold">Sources</legend>
        {sources.map((source, i) => (
          <div key={i} className="grid gap-2 rounded-md bg-muted/40 p-2 sm:grid-cols-[1fr_1fr_9rem_auto]">
            <Input aria-label={`Source ${i + 1} title`} placeholder="Title" maxLength={200} value={source.title} onChange={(e) => setSources(sources.map((s, j) => (j === i ? { ...s, title: e.target.value } : s)))} />
            <Input aria-label={`Source ${i + 1} link`} placeholder="https://" maxLength={500} value={source.url} onChange={(e) => setSources(sources.map((s, j) => (j === i ? { ...s, url: e.target.value } : s)))} />
            <Input aria-label={`Source ${i + 1} date checked`} type="date" value={source.verifiedOn ?? ''} onChange={(e) => setSources(sources.map((s, j) => (j === i ? { ...s, verifiedOn: e.target.value || undefined } : s)))} />
            <Button type="button" variant="outline" size="sm" onClick={() => setSources(sources.filter((_, j) => j !== i))}>Remove</Button>
          </div>
        ))}
        <Button type="button" variant="outline" size="sm" className="self-start" disabled={sources.length >= 15} onClick={() => setSources([...sources, { title: '', url: '' }])}>Add source</Button>
      </fieldset>

      <fieldset className="grid gap-3 rounded-md border p-3 sm:grid-cols-2">
        <legend className="px-1 text-sm font-semibold">Enquiry button (optional)</legend>
        <div className={field}>
          <Label htmlFor="article-cta-label">Button text</Label>
          <Input id="article-cta-label" maxLength={60} value={ctaLabel} onChange={(event) => setCtaLabel(event.target.value)} />
        </div>
        <div className={field}>
          <Label htmlFor="article-cta-href">Button link</Label>
          <Input id="article-cta-href" maxLength={300} value={ctaHref} onChange={(event) => setCtaHref(event.target.value)} />
        </div>
      </fieldset>

      <div className={field}>
        <Label htmlFor="article-source">External source link (optional, for card-style items)</Label>
        <Input id="article-source" type="url" maxLength={500} value={sourceUrl} onChange={(event) => setSourceUrl(event.target.value)} />
      </div>
      <label className="flex items-center gap-2 text-sm">
        <Checkbox checked={published} onCheckedChange={(value) => setPublished(value === true)} aria-label="Published" />
        Published on the website (unchecked = draft)
      </label>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onDone}>Cancel</Button>
        <Button type="submit" disabled={save.isPending}>{save.isPending ? 'Saving…' : 'Save article'}</Button>
      </DialogFooter>
    </form>
  )
}

function ArticleDialog({ article }: { article?: AdminArticle }) {
  const [open, setOpen] = useState(false)
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {article ? <Button variant="outline" size="sm">Edit</Button> : <Button size="sm">New article</Button>}
      </DialogTrigger>
      <DialogContent className="max-h-[85svh] overflow-y-auto sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>{article ? 'Edit article' : 'New article'}</DialogTitle>
          <DialogDescription>Published articles appear on the home page and in Recent Updates; articles with a slug also get their own page.</DialogDescription>
        </DialogHeader>
        <ArticleForm article={article} onDone={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  )
}

function PublishToggle({ article }: { article: AdminArticle }) {
  const queryClient = useQueryClient()
  const toggle = useMutation({
    mutationFn: () => adminApi.updateArticle(article.id, { published: !article.published }),
    onSuccess: (updated) => {
      toast.success(updated.published ? 'Published.' : 'Moved back to drafts.')
      void queryClient.invalidateQueries({ queryKey: ['admin', 'articles'] })
    },
    onError: (error) => toast.error(errorText(error)),
  })
  return (
    <Button variant="outline" size="sm" disabled={toggle.isPending} onClick={() => toggle.mutate()}>
      {article.published ? 'Unpublish' : 'Publish'}
    </Button>
  )
}

const columns: Column<AdminArticle>[] = [
  {
    header: 'Title',
    cell: (row) => (
      <div className="flex flex-col gap-0.5">
        <span className="font-medium">{row.title}</span>
        <span className="line-clamp-1 text-xs text-muted-foreground">{row.description}</span>
      </div>
    ),
  },
  { header: 'Category', cell: (row) => categoryName(row.category), className: 'hidden md:table-cell' },
  { header: 'Status', cell: (row) => <Badge variant={row.published ? 'default' : 'outline'}>{row.published ? 'Published' : 'Draft'}</Badge> },
  { header: 'Last updated', cell: (row) => formatDate(row.updatedAt), className: 'hidden lg:table-cell' },
  {
    header: 'Actions',
    cell: (row) => (
      <div className="flex flex-wrap gap-2">
        <ArticleDialog article={row} />
        <PublishToggle article={row} />
      </div>
    ),
  },
]

export function ArticlesAdminPage() {
  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-xl font-semibold">Recent Updates</h1>
        <p className="text-sm text-muted-foreground">Write articles with an image, title and description. Published articles appear on the home page and on the Recent Updates page.</p>
      </div>
      <ListView<AdminArticle>
        label="articles"
        queryKey={['admin', 'articles']}
        fetchPage={(query) => adminApi.articles(query)}
        columns={columns}
        rowKey={(row) => row.id}
        statusOptions={['published', 'draft']}
        searchPlaceholder="Search titles or descriptions"
        toolbar={<ArticleDialog />}
        emptyMessage="No articles yet. Create the first one."
      />
    </div>
  )
}
