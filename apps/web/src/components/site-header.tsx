import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="border-b border-neutral-200 bg-white/80 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-6 py-4">
        <Link href="/" className="text-sm font-semibold tracking-tight text-neutral-900">
          Storyhero
        </Link>
        <nav className="flex items-center gap-4 text-sm text-neutral-600">
          <Link href="/stories" className="hover:text-neutral-900">
            Stories
          </Link>
          <Link href="/login" className="hover:text-neutral-900">
            Sign in
          </Link>
        </nav>
      </div>
    </header>
  );
}
