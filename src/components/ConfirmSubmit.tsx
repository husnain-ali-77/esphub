"use client";

import { useRef } from "react";
import { useFormStatus } from "react-dom";
import { AlertTriangle, Loader2 } from "lucide-react";

/**
 * A button that asks "Are you sure?" before submitting the form it sits in.
 * Put it inside a <form action={...}> in place of the normal submit button.
 */
export function ConfirmSubmit({ label, title, message, confirmLabel, danger = true, className = "btn btn-danger" }: {
  label: React.ReactNode; title: string; message: string; confirmLabel: string; danger?: boolean; className?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button type="button" className={className} onClick={() => ref.current?.showModal()}>{label}</button>
      <dialog ref={ref} aria-labelledby="confirm-title" className="m-auto w-[min(92vw,26rem)] rounded-2xl border border-line bg-card p-0 text-fg shadow-2xl backdrop:bg-black/60"
        onClick={(e) => { if (e.target === ref.current) ref.current?.close(); }}>
        <div className="p-5">
          <div className="flex items-start gap-3">
            <span className={`grid size-10 shrink-0 place-items-center rounded-full ${danger ? "bg-danger/10 text-danger" : "bg-accent-subtle text-accent"}`}><AlertTriangle className="size-5" aria-hidden /></span>
            <div>
              <h2 id="confirm-title" className="t-h2">{title}</h2>
              <p className="mt-1 text-sm text-muted">{message}</p>
            </div>
          </div>
          <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => ref.current?.close()} autoFocus>Cancel</button>
            <ConfirmButton danger={danger}>{confirmLabel}</ConfirmButton>
          </div>
        </div>
      </dialog>
    </>
  );
}

function ConfirmButton({ danger, children }: { danger: boolean; children: React.ReactNode }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={`btn btn-sm ${danger ? "bg-danger text-bg hover:opacity-90" : "btn-primary"}`}>
      {pending && <Loader2 className="size-4 animate-spin" aria-hidden />}{children}
    </button>
  );
}
