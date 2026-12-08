"use client";

import Link from "next/link";
import { useEffect } from "react";
import { RefreshCw, ServerCrash } from "lucide-react";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  const offline = typeof navigator !== "undefined" && !navigator.onLine;
  return (
    <div className="mx-auto flex min-h-[70dvh] max-w-md flex-col items-center justify-center px-4 text-center">
      <span className="grid size-14 place-items-center rounded-full bg-danger/10 text-danger"><ServerCrash className="size-7" aria-hidden /></span>
      <h1 className="t-h1 mt-4">{offline ? "You're offline" : "Something went wrong on our side"}</h1>
      <p className="mt-2 text-muted">
        {offline ? "We couldn't reach EspHub. Check your internet connection, then try again." : "We couldn't load this page. Your data is safe. Please try again in a moment."}
      </p>
      <div className="mt-6 flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
        <button onClick={reset} className="btn btn-primary"><RefreshCw className="size-4" aria-hidden />Try again</button>
        <Link href="/" className="btn btn-secondary">Go to home</Link>
      </div>
      {error.digest && <p className="mt-6 text-xs text-muted">Error code: {error.digest}</p>}
    </div>
  );
}
