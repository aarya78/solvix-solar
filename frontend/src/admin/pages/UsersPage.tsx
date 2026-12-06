import { useState, type FormEvent } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ListView, type Column } from '../ListView'
import { adminApi, AdminApiError, type AdminUser, type Role, type Row } from '../api'
import { formatDate, text } from '../format'

const roles: Role[] = ['admin', 'editor']

function errorText(error: unknown, fallback: string) {
  return error instanceof AdminApiError ? error.message : fallback
}

function RoleSelect({ user }: { user: AdminUser }) {
  const queryClient = useQueryClient()
  const mutation = useMutation({
    mutationFn: (role: Role) => adminApi.updateUser(user.id, { role }),
    onSuccess: () => {
      toast.success('Role updated.')
      void queryClient.invalidateQueries({ queryKey: ['admin', 'users'] })
    },
    onError: (error) => toast.error(errorText(error, 'Could not change the role.')),
  })
  return (
    <Select value={user.role} onValueChange={(value) => mutation.mutate(value as Role)} disabled={mutation.isPending}>
      <SelectTrigger aria-label={`Role for ${user.email}`} className="h-8 w-32">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {roles.map((role) => <SelectItem key={role} value={role}>{role}</SelectItem>)}
      </SelectContent>
    </Select>
  )
}

function ActiveToggle({ user, currentUserId }: { user: AdminUser; currentUserId: string }) {
  const queryClient = useQueryClient()
  const mutation = useMutation({
    mutationFn: () => adminApi.updateUser(user.id, { active: !user.active }),
    onSuccess: (updated) => {
      toast.success(updated.active ? 'Access restored.' : 'Access removed and sessions ended.')
      void queryClient.invalidateQueries({ queryKey: ['admin', 'users'] })
    },
    onError: (error) => toast.error(errorText(error, 'Could not change access.')),
  })
  return (
    <Button variant="outline" size="sm" disabled={mutation.isPending || user.id === currentUserId} onClick={() => mutation.mutate()}>
      {user.active ? 'Deactivate' : 'Activate'}
    </Button>
  )
}

function ResetPassword({ user }: { user: AdminUser }) {
  const [open, setOpen] = useState(false)
  const [password, setPassword] = useState('')
  const mutation = useMutation({
    mutationFn: () => adminApi.updateUser(user.id, { password }),
    onSuccess: () => {
      toast.success('Password changed. Existing sessions for this user were ended.')
      setPassword('')
      setOpen(false)
    },
    onError: (error) => toast.error(errorText(error, 'Could not change the password.')),
  })
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">Set password</Button>
      </DialogTrigger>
      <DialogContent>
        <form className="flex flex-col gap-4" onSubmit={(event: FormEvent) => { event.preventDefault(); mutation.mutate() }}>
          <DialogHeader>
            <DialogTitle>Set a new password</DialogTitle>
            <DialogDescription>{user.email}. At least 12 characters.</DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-2">
            <Label htmlFor={`pw-${user.id}`}>New password</Label>
            <Input id={`pw-${user.id}`} type="password" autoComplete="new-password" minLength={12} required value={password} onChange={(event) => setPassword(event.target.value)} />
          </div>
          <DialogFooter>
            <Button type="submit" disabled={mutation.isPending || password.length < 12}>Save password</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function CreateUser() {
  const queryClient = useQueryClient()
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ email: '', displayName: '', role: 'editor' as Role, password: '' })
  const mutation = useMutation({
    mutationFn: () => adminApi.createUser(form),
    onSuccess: () => {
      toast.success('Staff account created.')
      setForm({ email: '', displayName: '', role: 'editor', password: '' })
      setOpen(false)
      void queryClient.invalidateQueries({ queryKey: ['admin', 'users'] })
    },
    onError: (error) => toast.error(errorText(error, 'Could not create the account.')),
  })
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm">Add staff account</Button>
      </DialogTrigger>
      <DialogContent>
        <form className="flex flex-col gap-4" onSubmit={(event: FormEvent) => { event.preventDefault(); mutation.mutate() }}>
          <DialogHeader>
            <DialogTitle>Add a staff account</DialogTitle>
            <DialogDescription>Editors manage content and requests. Admins also see personal data, exports and accounts.</DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-2">
            <Label htmlFor="new-email">Email</Label>
            <Input id="new-email" type="email" required value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="new-name">Name</Label>
            <Input id="new-name" required maxLength={160} value={form.displayName} onChange={(event) => setForm({ ...form, displayName: event.target.value })} />
          </div>
          <div className="flex flex-col gap-2">
            <Label>Role</Label>
            <Select value={form.role} onValueChange={(value) => setForm({ ...form, role: value as Role })}>
              <SelectTrigger aria-label="Role"><SelectValue /></SelectTrigger>
              <SelectContent>
                {roles.map((role) => <SelectItem key={role} value={role}>{role}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="new-password">Temporary password</Label>
            <Input id="new-password" type="password" autoComplete="new-password" minLength={12} required value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} />
          </div>
          <DialogFooter>
            <Button type="submit" disabled={mutation.isPending}>Create account</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export function UsersPage({ currentUserId }: { currentUserId: string }) {
  const columns: Column<Row>[] = [
    { header: 'Name', cell: (row) => text(row.displayName) },
    { header: 'Email', cell: (row) => text(row.email) },
    { header: 'Role', cell: (row) => <RoleSelect user={row as unknown as AdminUser} /> },
    { header: 'Access', cell: (row) => <Badge variant={row.active ? 'default' : 'outline'}>{row.active ? 'Active' : 'Disabled'}</Badge> },
    { header: 'Last sign-in', cell: (row) => formatDate(row.lastLoginAt), className: 'hidden lg:table-cell' },
    {
      header: 'Actions',
      cell: (row) => (
        <div className="flex flex-wrap gap-2">
          <ActiveToggle user={row as unknown as AdminUser} currentUserId={currentUserId} />
          <ResetPassword user={row as unknown as AdminUser} />
        </div>
      ),
    },
  ]
  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-xl font-semibold">Staff accounts</h1>
        <p className="text-sm text-muted-foreground">You cannot remove your own admin access. Deactivating an account ends its sessions at once.</p>
      </div>
      <ListView<Row>
        label="staff accounts"
        queryKey={['admin', 'users']}
        fetchPage={(query) => adminApi.users(query)}
        columns={columns}
        rowKey={(row) => String(row.id)}
        searchPlaceholder="Search email or name"
        emptyMessage="No staff accounts yet."
        toolbar={<CreateUser />}
      />
    </div>
  )
}
