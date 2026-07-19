import Link from "next/link";

export default function HomePage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-6 py-12">
      <section className="w-full max-w-2xl rounded-3xl border border-slate-200 bg-white/80 p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900/80">
        <p className="text-sm font-medium uppercase tracking-[0.3em] text-sky-600 dark:text-sky-400">Trust Layer</p>
        <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">Secure code review starts here.</h1>
        <p className="mt-4 text-lg text-slate-600 dark:text-slate-300">
          Sign in to access your protected dashboard. Code analysis features are coming later.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link className="rounded-lg bg-sky-600 px-5 py-3 text-center font-semibold text-white transition hover:bg-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-400 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 dark:focus:ring-offset-slate-950" href="/login">
            Log in
          </Link>
          <Link className="rounded-lg border border-slate-300 px-5 py-3 text-center font-semibold transition hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:hover:bg-slate-800 dark:focus:ring-offset-slate-950" href="/signup">
            Create account
          </Link>
        </div>
      </section>
    </main>
  );
}
