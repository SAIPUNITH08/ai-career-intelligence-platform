import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { AppShell } from "@/components/app-shell";
import { getDisplayName } from "@/lib/profile";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Belt-and-suspenders: middleware already redirects unauthenticated users,
  // but guard here too in case this layout is ever reached directly.
  if (!user) redirect("/login");

  const name = getDisplayName(user);

  return (
    <AppShell name={name} email={user.email || ""}>
      {children}
    </AppShell>
  );
}