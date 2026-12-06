import { useEffect } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Navigate, Route, Routes } from 'react-router-dom'
import { AlertCircle } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { AdminLayout } from './AdminLayout'
import { AdminLogin } from './AdminLogin'
import { adminApi, AdminApiError, setCsrfToken, type Session } from './api'
import { AuditPage } from './pages/AuditPage'
import { ContentEditorPage, ContentPage } from './pages/ContentPage'
import { CustomersPage } from './pages/CustomersPage'
import { OverviewPage } from './pages/OverviewPage'
import { SubmissionsPage } from './pages/SubmissionsPage'
import { UsersPage } from './pages/UsersPage'

const sessionKey = ['admin', 'session'] as const

function Forbidden() {
  return (
    <Alert variant="destructive">
      <AlertCircle />
      <AlertTitle>Admins only</AlertTitle>
      <AlertDescription>Your editor role cannot open this page.</AlertDescription>
    </Alert>
  )
}

export default function AdminApp() {
  const queryClient = useQueryClient()
  const session = useQuery({
    queryKey: sessionKey,
    queryFn: async () => {
      const current = await adminApi.session()
      setCsrfToken(current.csrfToken)
      return current
    },
    retry: false,
    staleTime: Infinity,
  })

  useEffect(() => {
    document.title = 'Solvix admin'
  }, [])

  const signedIn = (next: Session) => {
    setCsrfToken(next.csrfToken)
    queryClient.setQueryData(sessionKey, next)
  }

  async function signOut() {
    await adminApi.logout().catch(() => undefined)
    setCsrfToken('')
    queryClient.setQueryData(sessionKey, null)
    queryClient.removeQueries({ predicate: (query) => query.queryKey[0] === 'admin' && query.queryKey[1] !== 'session' })
  }

  if (session.isPending) {
    return <div className="p-8 text-sm text-muted-foreground" role="status">Checking your session…</div>
  }
  if (session.isError && !(session.error instanceof AdminApiError && session.error.status === 401)) {
    return (
      <div className="p-8">
        <Alert variant="destructive">
          <AlertCircle />
          <AlertTitle>Admin is unavailable</AlertTitle>
          <AlertDescription className="flex flex-col items-start gap-2">
            <span>Try again in a moment.</span>
            <Button variant="outline" size="sm" onClick={() => void session.refetch()}>Try again</Button>
          </AlertDescription>
        </Alert>
      </div>
    )
  }
  const current = session.data
  if (!current) return <AdminLogin onSignedIn={signedIn} />

  const isAdmin = current.user.role === 'admin'
  return (
    <AdminLayout user={current.user} onSignOut={signOut}>
      <Routes>
        <Route index element={<OverviewPage />} />
        <Route path="submissions" element={<Navigate to="/admin/submissions/service" replace />} />
        <Route path="submissions/:kind" element={<SubmissionsPage role={current.user.role} />} />
        <Route path="customers" element={<CustomersPage role={current.user.role} />} />
        <Route path="content" element={<ContentPage />} />
        <Route path="content/:key" element={<ContentEditorPage />} />
        <Route path="users" element={isAdmin ? <UsersPage currentUserId={current.user.id} /> : <Forbidden />} />
        <Route path="audit" element={isAdmin ? <AuditPage /> : <Forbidden />} />
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Routes>
    </AdminLayout>
  )
}
