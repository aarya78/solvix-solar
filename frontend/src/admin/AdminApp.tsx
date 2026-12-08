import { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Navigate, Route, Routes } from "react-router-dom";
import { AlertCircle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { AdminLayout } from "./AdminLayout";
import { AdminLogin } from "./AdminLogin";
import { adminApi, AdminApiError, setCsrfToken, type Session } from "./api";
import { AuditPage } from "./pages/AuditPage";
import { ComingSoonPage } from "./pages/ComingSoonPage";
import { CustomerDetailPage } from "./pages/CustomerDetailPage";
import { LeadsPage } from "./pages/LeadsPage";
import { VisitorDetailPage } from "./pages/VisitorDetailPage";
import { VisitorsPage } from "./pages/VisitorsPage";
import { ReportsPage } from "./pages/ReportsPage";
import { ArticlesAdminPage } from "./pages/ArticlesAdminPage";
import { ContentEditorPage, ContentPage } from "./pages/ContentPage";
import { CustomersPage } from "./pages/CustomersPage";
import { OverviewPage } from "./pages/OverviewPage";
import { SubmissionsPage } from "./pages/SubmissionsPage";
import { UsersPage } from "./pages/UsersPage";

const sessionKey = ["admin", "session"] as const;

function Forbidden() {
  return (
    <Alert variant="destructive">
      <AlertCircle />
      <AlertTitle>Admins only</AlertTitle>
      <AlertDescription>
        Your editor role cannot open this page.
      </AlertDescription>
    </Alert>
  );
}

export default function AdminApp() {
  const queryClient = useQueryClient();
  const session = useQuery({
    queryKey: sessionKey,
    queryFn: async () => {
      const current = await adminApi.session();
      setCsrfToken(current.csrfToken);
      return current;
    },
    retry: false,
    staleTime: Infinity,
  });

  useEffect(() => {
    document.title = "Solvix admin";
  }, []);

  const signedIn = (next: Session) => {
    setCsrfToken(next.csrfToken);
    queryClient.setQueryData(sessionKey, next);
  };

  async function signOut() {
    await adminApi.logout().catch(() => undefined);
    setCsrfToken("");
    queryClient.setQueryData(sessionKey, null);
    queryClient.removeQueries({
      predicate: (query) =>
        query.queryKey[0] === "admin" && query.queryKey[1] !== "session",
    });
  }

  if (session.isPending) {
    return (
      <div className="p-8 text-sm text-muted-foreground" role="status">
        Checking your session…
      </div>
    );
  }
  if (
    session.isError &&
    !(session.error instanceof AdminApiError && session.error.status === 401)
  ) {
    return (
      <div className="p-8">
        <Alert variant="destructive">
          <AlertCircle />
          <AlertTitle>Admin is unavailable</AlertTitle>
          <AlertDescription className="flex flex-col items-start gap-2">
            <span>Try again in a moment.</span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => void session.refetch()}
            >
              Try again
            </Button>
          </AlertDescription>
        </Alert>
      </div>
    );
  }
  const current = session.data;
  if (!current) return <AdminLogin onSignedIn={signedIn} />;

  const role = current.user.role;
  const isAdmin = role === "admin";
  return (
    <AdminLayout user={current.user} onSignOut={signOut}>
      <Routes>
        <Route index element={<OverviewPage />} />
        <Route
          path="users"
          element={<Navigate to="/admin/users/registered" replace />}
        />
        <Route
          path="users/registered"
          element={<CustomersPage role={role} />}
        />
        <Route
          path="users/registered/:id"
          element={isAdmin ? <CustomerDetailPage /> : <Forbidden />}
        />
        <Route
          path="users/leads"
          element={isAdmin ? <LeadsPage /> : <Forbidden />}
        />
        <Route
          path="users/visitors"
          element={isAdmin ? <VisitorsPage /> : <Forbidden />}
        />
        <Route
          path="users/visitors/:id"
          element={isAdmin ? <VisitorDetailPage /> : <Forbidden />}
        />
        <Route
          path="reports"
          element={isAdmin ? <ReportsPage /> : <Forbidden />}
        />
        <Route
          path="requests"
          element={<SubmissionsPage role={role} basePath="/admin/requests" />}
        />
        <Route
          path="requests/:kind"
          element={<SubmissionsPage role={role} basePath="/admin/requests" />}
        />
        <Route
          path="submissions"
          element={<Navigate to="/admin/requests" replace />}
        />
        <Route
          path="submissions/:kind"
          element={<SubmissionsPage role={role} basePath="/admin/requests" />}
        />
        <Route
          path="customers"
          element={<Navigate to="/admin/users/registered" replace />}
        />
        <Route path="content" element={<ContentPage />} />
        <Route path="content/:key" element={<ContentEditorPage />} />
        <Route path="news" element={<ArticlesAdminPage />} />
        <Route
          path="calculator"
          element={
            <ComingSoonPage
              title="Calculator activity"
              description="Calculator runs and usage."
            />
          }
        />
        <Route
          path="calculator/values"
          element={
            <ComingSoonPage
              title="Calculator values"
              description="Rates and constants used by the calculators."
            />
          }
        />
        <Route
          path="panels"
          element={
            <ComingSoonPage
              title="Panel designs"
              description="Saved panel designs and templates."
            />
          }
        />
        <Route
          path="team"
          element={
            isAdmin ? (
              <UsersPage currentUserId={current.user.id} />
            ) : (
              <Forbidden />
            )
          }
        />
        <Route path="audit" element={isAdmin ? <AuditPage /> : <Forbidden />} />
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Routes>
    </AdminLayout>
  );
}
