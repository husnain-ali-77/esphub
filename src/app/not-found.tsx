import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60dvh] max-w-md flex-col items-center justify-center px-4 text-center">
      <p className="t-label">404</p>
      <h1 className="t-h1 mt-2">We couldn't find that page</h1>
      <p className="mt-2 text-muted">It may have been removed, or the link is wrong.</p>
      <Link href="/" className="btn btn-primary mt-6">Go home</Link>
    </div>
  );
}
