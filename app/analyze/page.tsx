import Link from "next/link";
import { redirect } from "next/navigation";
import { AnalyzeForm } from "@/components/AnalyzeForm";
import { createClient } from "@/lib/supabase-server";

export default async function AnalyzePage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <main className="min-h-screen bg-[#0b1120] px-6 py-8 text-slate-100">
      <div className="mx-auto max-w-6xl">
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Link className="font-mono text-sm text-slate-400 transition hover:text-cyan-300" href="/dashboard">
            ← Back to dashboard
          </Link>
          <p className="font-mono text-xs text-slate-500">Signed in as {user.email}</p>
        </div>
        <AnalyzeForm />
      </div>
    </main>
  );
}
