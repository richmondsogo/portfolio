import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center gap-4 px-6 py-24">
      <p className="text-sm font-medium text-secondary">404</p>
      <h1 className="text-2xl font-semibold tracking-tight text-on-surface">Page not found</h1>
      <p className="text-[15.5px] text-secondary">
        Nothing lives at this URL. If you followed a link to a draft note, it hasn&apos;t been
        tagged published yet.
      </p>
      <div className="pt-2">
        <Link
          href="/"
          className="text-sm font-medium text-on-surface underline decoration-border underline-offset-4 hover:decoration-on-surface"
        >
          Return home
        </Link>
      </div>
    </main>
  );
}
