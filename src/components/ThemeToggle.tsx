"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { setTheme } from "@/app/actions";

export function ThemeToggle({ withLabel }: { withLabel?: boolean }) {
  const [dark, setDark] = useState(true);
  useEffect(() => setDark(document.documentElement.classList.contains("dark")), []);
  function toggle() {
    const next = !dark;
    setDark(next);
    const html = document.documentElement;
    html.classList.add("theme-fade");
    html.classList.toggle("dark", next);
    setTimeout(() => html.classList.remove("theme-fade"), 350);
    setTheme(next ? "dark" : "light");
  }
  return (
    <button type="button" onClick={toggle} className={withLabel ? "btn btn-secondary" : "btn btn-ghost btn-sm px-2"} aria-label={`Switch to ${dark ? "light" : "dark"} mode`}>
      {dark ? <Sun className="size-4" aria-hidden /> : <Moon className="size-4" aria-hidden />}
      {withLabel && (dark ? "Switch to light mode" : "Switch to dark mode")}
    </button>
  );
}
