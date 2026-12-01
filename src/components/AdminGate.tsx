import { useEffect, type ReactNode } from "react";
import { useNavigate } from "@tanstack/react-router";
import { AdminShell } from "@/components/admin/AdminShell";
import { useAdminAuth } from "@/lib/admin";
import { supabase } from "@/integrations/supabase/client";

export function AdminGate({ children }: { children: ReactNode }) {
  const { loading, userId, isAdmin } = useAdminAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !userId) {
      navigate({ to: "/admin/login" });
    }
  }, [loading, userId, navigate]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--admin-bg)] text-[var(--admin-text-muted)]">
        Loading…
      </div>
    );
  }
  if (!userId) return null;
  if (!isAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--admin-bg)] px-6">
        <div className="max-w-md text-center">
          <h1 className="text-2xl font-semibold text-[var(--admin-text)]">Not authorized</h1>
          <p className="mt-3 text-sm text-[var(--admin-text-muted)]">
            Your account is signed in but doesn't have admin access. Ask the site owner to grant the
            admin role to your user ID.
          </p>
          <button
            onClick={() => supabase.auth.signOut()}
            className="mt-6 text-sm text-[var(--admin-primary)] underline underline-offset-4"
          >
            Sign out
          </button>
        </div>
      </div>
    );
  }

  return <AdminShell>{children}</AdminShell>;
}
