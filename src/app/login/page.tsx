import { LoginForm } from "./login-form";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;

  return (
    <main className="flex flex-1 items-center justify-center px-4">
      <div className="w-full max-w-sm rounded-lg border border-border p-8">
        <h1 className="mb-1 text-xl font-semibold text-ink">OnePoint</h1>
        <p className="mb-6 text-sm text-ink-soft">Sign in to see your day.</p>
        <LoginForm next={next ?? "/dashboard"} />
      </div>
    </main>
  );
}
