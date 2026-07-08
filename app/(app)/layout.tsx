import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Sidebar } from "@/components/sidebar";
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
    <div className="flex">
      <Sidebar name={name} email={user.email || ""} />
      <main className="flex-1 min-h-screen p-8 max-w-[1200px]">{children}</main>
    </div>
  );
}
