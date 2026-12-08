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
  const [sourceUrl, setSourceUrl] = useState(article?.sourceUrl ?? '')
  const [published, setPublished] = useState(article?.published ?? false)

  const save = useMutation({
    mutationFn: (input: ArticleInput) => (article ? adminApi.updateArticle(article.id, input) : adminApi.createArticle(input)),
    onSuccess: () => {
      toast.success(article ? 'Article updated.' : 'Article saved.')
      void queryClient.invalidateQueries({ queryKey: ['admin', 'articles'] })
      onDone()
    },
    onError: (error) => toast.error(errorText(error)),
  })

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    save.mutate({ title, description, category, imageUrl, sourceUrl: sourceUrl || '', published })
  }

  return (
    <form className="flex flex-col gap-4" onSubmit={submit}>
      <div className="flex flex-col gap-2">
        <Label htmlFor="article-title">Title</Label>
        <Input id="article-title" required maxLength={200} value={title} onChange={(event) => setTitle(event.target.value)} />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="article-description">Description</Label>
        <Textarea id="article-description" required maxLength={500} value={description} onChange={(event) => setDescription(event.target.value)} />
      </div>
      <div className="flex flex-col gap-2">
        <Label>Category</Label>
        <Select value={category} onValueChange={setCategory}>
          <SelectTrigger aria-label="Category"><SelectValue /></SelectTrigger>
          <SelectContent>
            {NEWS_TOPICS.map((topic) => <SelectItem key={topic.id} value={topic.id}>{topic.name}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="article-image">Image address (https)</Label>
        <Input id="article-image" type="url" required maxLength={500} value={imageUrl} onChange={(event) => setImageUrl(event.target.value)} />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="article-source">Source link (optional)</Label>
        <Input id="article-source" type="url" maxLength={500} value={sourceUrl} onChange={(event) => setSourceUrl(event.target.value)} />
      </div>
      <label className="flex items-center gap-2 text-sm">
        <Checkbox checked={published} onCheckedChange={(value) => setPublished(value === true)} aria-label="Published" />
        Published on the website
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
      <DialogContent className="max-h-[85svh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{article ? 'Edit article' : 'New article'}</DialogTitle>
          <DialogDescription>Published articles appear on the home page and in Recent Updates.</DialogDescription>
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
