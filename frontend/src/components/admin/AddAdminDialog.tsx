import { useState, type FormEvent } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { UserPlus } from 'lucide-react'
import { toast } from 'sonner'
import { adminApi } from '@/lib/admin-api'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Spinner } from '@/components/ui/spinner'

export function AddAdminDialog({ onClose }: { onClose: () => void }) {
  const [displayName, setDisplayName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const queryClient = useQueryClient()
  const create = useMutation({
    mutationFn: () =>
      adminApi.createUser({ displayName: displayName.trim(), email: email.trim(), password }),
    onSuccess: async () => {
      setPassword('')
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['admin', 'resources', 'team'] }),
        queryClient.invalidateQueries({ queryKey: ['admin', 'overview'] }),
      ])
      toast.success('Admin user added')
      onClose()
    },
  })
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!create.isPending) create.mutate()
  }
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !create.isPending) onClose()
      }}
    >
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add admin user</DialogTitle>
          <DialogDescription>
            This account will have full administrator access. Share the credentials privately with
            the intended team member.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-5">
          <fieldset disabled={create.isPending} className="m-0 min-w-0 space-y-5 border-0 p-0">
            <div className="space-y-2">
              <Label htmlFor="new-admin-name">Full name</Label>
              <Input
                id="new-admin-name"
                value={displayName}
                onChange={(event) => setDisplayName(event.target.value)}
                autoComplete="off"
                required
                maxLength={160}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="new-admin-email">Email address</Label>
              <Input
                id="new-admin-email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="off"
                required
                maxLength={200}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="new-admin-password">Password</Label>
              <Input
                id="new-admin-password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="new-password"
                aria-describedby="new-admin-password-hint"
                required
                minLength={12}
                maxLength={256}
              />
              <p id="new-admin-password-hint" className="text-xs text-sub">
                At least 12 characters. No invitation email is sent.
              </p>
            </div>
            {create.isError && (
              <p
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-destructive"
              >
                {create.error.message}
              </p>
            )}
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" disabled={create.isPending}>
                {create.isPending ? (
                  <Spinner aria-hidden="true" />
                ) : (
                  <UserPlus className="size-4" />
                )}
                {create.isPending ? 'Adding…' : 'Add admin user'}
              </Button>
            </div>
          </fieldset>
        </form>
      </DialogContent>
    </Dialog>
  )
}
