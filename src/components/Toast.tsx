"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { CheckCircle2, X } from "lucide-react";

/** Shows ?toast=... as a toast, then removes it from the URL. */
export function Toast() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    const t = params.get("toast");
    if (!t) return;
    setMsg(t);
    const rest = new URLSearchParams(params.toString());
    rest.delete("toast");
    router.replace(rest.size ? `${pathname}?${rest}` : pathname, { scroll: false });
    const timer = setTimeout(() => setMsg(null), 4000);
    return () => clearTimeout(timer);
  }, [params, pathname, router]);

  if (!msg) return null;
  return (
    <div role="status" aria-live="polite" className="fixed inset-x-0 bottom-24 z-50 flex justify-center px-4 md:bottom-8">
      <div className="flex max-w-md items-center gap-3 rounded-xl border border-line bg-raised px-4 py-3 shadow-lg">
        <CheckCircle2 className="size-5 shrink-0 text-accent" aria-hidden />
        <span className="text-sm">{msg}</span>
        <button onClick={() => setMsg(null)} aria-label="Close" className="ml-1 text-muted hover:text-fg"><X className="size-4" /></button>
      </div>
    </div>
  );
}
