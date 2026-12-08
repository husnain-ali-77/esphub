"use client";

import { useFormStatus } from "react-dom";
import { Loader2 } from "lucide-react";

/** A submit button that shows a spinner while its form's action is running. */
export function PendingButton({ children, disabled, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const { pending } = useFormStatus();
  return (
    <button {...props} disabled={disabled || pending} aria-busy={pending || undefined} data-pending={pending || undefined}>
      {pending && <Loader2 className="size-4 shrink-0 animate-spin" aria-hidden />}
      {children}
    </button>
  );
}
