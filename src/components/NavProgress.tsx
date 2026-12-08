"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

/** Thin bar at the top of the page while a new page or form result is loading. */
export function NavProgress() {
  const pathname = usePathname();
  const search = useSearchParams();
  const [state, setState] = useState<"idle" | "loading" | "done">("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    const start = () => {
      clearTimeout(timer.current);
      setState("loading");
      timer.current = setTimeout(() => setState("idle"), 10000); // never get stuck
    };
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as HTMLElement).closest("a");
      if (!a || a.target || a.hasAttribute("download")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || (url.pathname === location.pathname && url.search === location.search)) return;
      start();
    };
    const onSubmit = () => start();
    const onDone = () => setState((s) => (s === "loading" ? "done" : s));
    document.addEventListener("click", onClick, true);
    document.addEventListener("submit", onSubmit, true);
    window.addEventListener("esphub:done", onDone);
    return () => { document.removeEventListener("click", onClick, true); document.removeEventListener("submit", onSubmit, true); window.removeEventListener("esphub:done", onDone); };
  }, []);

  // The URL changed, so the new page has arrived.
  useEffect(() => { setState((s) => (s === "loading" ? "done" : s)); }, [pathname, search]);
  useEffect(() => {
    if (state !== "done") return;
    clearTimeout(timer.current);
    const t = setTimeout(() => setState("idle"), 350);
    return () => clearTimeout(t);
  }, [state]);

  return <div aria-hidden className={`nav-progress ${state}`} />;
}
