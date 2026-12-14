import { useState, type FormEvent } from 'react'
import { ApiError, api } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'

const MAX_RESUME_BYTES = 3 * 1024 * 1024
const RESUME_TYPES = ['pdf', 'doc', 'docx'] as const
type ResumeType = (typeof RESUME_TYPES)[number]

function readBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result).split(',')[1] ?? '')
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })
}

export function JobApplicationDialog({ role, onOpenChange }: { role: string; onOpenChange: (open: boolean) => void }) {
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [ref, setRef] = useState<string | null>(null)

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const file = data.get('resume')
    if (!(file instanceof File) || file.size === 0) return setError('Please attach your resume.')
    const type = file.name.split('.').pop()?.toLowerCase() as ResumeType | undefined
    if (!type || !RESUME_TYPES.includes(type)) return setError('Your resume must be a PDF, DOC or DOCX file.')
    if (file.size > MAX_RESUME_BYTES) return setError('Your resume must be 3 MB or smaller.')

    setSubmitting(true)
    setError(null)
    try {
      const receipt = await api.post<{ ref: string }>('/api/job-applications', {
        name: String(data.get('name') ?? ''),
        phone: String(data.get('phone') ?? ''),
        address: String(data.get('address') ?? ''),
        resumeName: file.name,
        resumeType: type,
        resumeData: await readBase64(file),
      })
      setRef(receipt.ref)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'We could not send your application. Please try again or call us.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog open onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Apply for {role}</DialogTitle>
          <DialogDescription>Add your details and attach your resume. PDF, DOC or DOCX, up to 3 MB.</DialogDescription>
        </DialogHeader>

        {ref ? (
          <div className="flex flex-col gap-4 text-sm text-sub">
            <p>Thank you. We have received your application.</p>
            <p>
              Your reference: <b className="font-semibold text-ink">{ref}</b>
            </p>
            <Button type="button" onClick={() => onOpenChange(false)} className="h-11 rounded-lg bg-ink text-white hover:bg-navy">
              Close
            </Button>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="flex flex-col gap-4">
            <div className="grid gap-2">
              <Label htmlFor="job-name">Full name</Label>
              <Input id="job-name" name="name" required maxLength={160} autoComplete="name" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="job-phone">Phone</Label>
              <Input id="job-phone" name="phone" type="tel" required maxLength={32} autoComplete="tel" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="job-address">Address</Label>
              <Textarea id="job-address" name="address" required maxLength={2000} rows={3} autoComplete="street-address" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="job-resume">Resume</Label>
              <Input id="job-resume" name="resume" type="file" accept=".pdf,.doc,.docx" required />
            </div>
            {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
            <Button type="submit" disabled={submitting} className="h-11 rounded-lg bg-ink text-white hover:bg-navy">
              {submitting ? 'Sending…' : 'Submit application'}
            </Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}
