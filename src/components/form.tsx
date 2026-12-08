"use client";

import { createContext, startTransition, useActionState, useContext, useEffect } from "react";
import { AlertCircle, Loader2 } from "lucide-react";
import type { FormState } from "@/app/actions";

const Ctx = createContext<{ state: FormState; pending: boolean }>({ state: undefined, pending: false });

/** A form wired to a server action that returns field errors. */
export function Form({ action, children, className }: { action: (s: FormState, f: FormData) => Promise<FormState>; children: React.ReactNode; className?: string }) {
  const [state, formAction, pending] = useActionState(action, undefined);
  // Tell the top loading bar the form finished (when it shows errors instead of moving to a new page).
  useEffect(() => { if (!pending && state) window.dispatchEvent(new Event("esphub:done")); }, [pending, state]);
  // Submit manually so React doesn't clear the fields when the server returns errors.
  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const submitter = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const data = new FormData(e.currentTarget, submitter);
    startTransition(() => formAction(data));
  }
  return (
    <Ctx.Provider value={{ state, pending }}>
      <form onSubmit={onSubmit} className={className} noValidate>
        {state?.error && (
          <p role="alert" className="mb-4 flex items-start gap-2 rounded-xl border border-danger/40 bg-danger/10 px-3 py-2.5 text-sm text-danger">
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />{state.error}
          </p>
        )}
        {children}
      </form>
    </Ctx.Provider>
  );
}

type FieldProps = {
  name: string; label: string; type?: string; placeholder?: string; defaultValue?: string | number; hint?: string;
  as?: "input" | "textarea" | "select"; options?: (string | { value: string; label: string })[]; required?: boolean; autoComplete?: string; className?: string; min?: number; max?: number;
};

export function Field({ name, label, type = "text", as = "input", options, hint, className, required, ...rest }: FieldProps) {
  const { state } = useContext(Ctx);
  const error = state?.errors?.[name];
  const id = `f-${name}`;
  const common = { id, name, "aria-invalid": error ? true : undefined, "aria-describedby": error ? `${id}-err` : hint ? `${id}-hint` : undefined, className: "field", required };
  return (
    <div className={className ?? "mb-4"}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">{label}{required && <span className="text-danger"> *</span>}</label>
      {as === "textarea" ? <textarea {...common} placeholder={rest.placeholder} defaultValue={rest.defaultValue} />
        : as === "select" ? (
          <select {...common} defaultValue={rest.defaultValue ?? ""}>
            {options?.map((o) => typeof o === "string" ? <option key={o} value={o}>{o || "Any"}</option> : <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        ) : <input {...common} type={type} {...rest} />}
      {error ? <p id={`${id}-err`} className="mt-1.5 text-sm text-danger">{error}</p>
        : hint ? <p id={`${id}-hint`} className="mt-1.5 text-sm text-muted">{hint}</p> : null}
    </div>
  );
}

export function Submit({ children, className = "btn btn-primary w-full", name, value }: { children: React.ReactNode; className?: string; name?: string; value?: string }) {
  const { pending } = useContext(Ctx);
  return (
    <button type="submit" className={className} disabled={pending} name={name} value={value}>
      {pending && <Loader2 className="size-4 animate-spin" aria-hidden />}{children}
    </button>
  );
}
