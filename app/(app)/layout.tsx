import { createClient } from "@/lib/supabase/server";
import { AppShell } from "@/components/app-shell";
import { getDisplayName } from "@/lib/profile";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Public-first — no redirect. Pass user (or null) to shell.
  const name = user ? getDisplayName(user) : null;

  return (
    <AppShell name={name} email={user?.email ?? null}>
      {children}
    </AppShell>
  );
}