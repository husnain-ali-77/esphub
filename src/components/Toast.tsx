"use client";

import { useEffect, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { CheckCircle2, Loader2, X } from "lucide-react";
import { undoLast } from "@/app/actions";

/** Shows ?toast=... as a toast (with an Undo button when ?undo=... is set), then removes them from the URL. */
export function Toast() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [msg, setMsg] = useState<{ text: string; undo: string | null; back: string } | null>(null);
  const [pending, start] = useTransition();

  useEffect(() => {
    const t = params.get("toast");
    if (!t) return;
    const rest = new URLSearchParams(params.toString());
    rest.delete("toast");
    rest.delete("undo");
    const back = rest.size ? `${pathname}?${rest}` : pathname;
    const undo = params.get("undo");
    setMsg({ text: t, undo, back });
    router.replace(back, { scroll: false });
    const timer = setTimeout(() => setMsg(null), undo ? 8000 : 4000);
    return () => clearTimeout(timer);
  }, [params, pathname, router]);

  if (!msg) return null;
  return (
    <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-24 z-50 flex justify-center px-4 md:bottom-8">
      <div className="toast-in pointer-events-auto flex max-w-md items-center gap-3 rounded-xl border border-line bg-raised px-4 py-3 shadow-lg">
        <CheckCircle2 className="size-5 shrink-0 text-accent" aria-hidden />
        <span className="text-sm">{msg.text}</span>
        {msg.undo && (
          <button className="ml-1 inline-flex items-center gap-1 rounded-lg px-2 py-1 text-sm font-semibold text-accent hover:bg-accent-subtle" disabled={pending}
            onClick={() => start(() => undoLast(msg.undo!, msg.back))}>
            {pending && <Loader2 className="size-3.5 animate-spin" aria-hidden />}Undo
          </button>
        )}
        <button onClick={() => setMsg(null)} aria-label="Close" className="ml-1 text-muted hover:text-fg"><X className="size-4" /></button>
      </div>
    </div>
  );
}
