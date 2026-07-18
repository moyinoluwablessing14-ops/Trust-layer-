import { redirect } from "next/navigation";
import { LogoutButton } from "@/components/LogoutButton";
import { createClient } from "@/lib/supabase-server";

export default async function DashboardPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <main className="min-h-screen px-6 py-12">
      <section className="mx-auto max-w-4xl rounded-3xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.25em] text-sky-600 dark:text-sky-400">Dashboard</p>
            <h1 className="mt-3 text-3xl font-bold tracking-tight">Welcome, {user.email}</h1>
            <p className="mt-3 max-w-2xl text-slate-600 dark:text-slate-300">
              Trust Layer authentication is ready. Code analysis features have not been built yet.
            </p>
          </div>
          <LogoutButton />
        </div>
      </section>
    </main>
  );
}
