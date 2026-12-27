"use client";

import { useActionState } from "react";
import s from "./admin.module.css";

type Said = { error?: string; ok?: string };

/** A form that says how it went, under its button */
export default function SayForm({ action, button, children }: { action: (_: Said, f: FormData) => Promise<Said>; button: string; children: React.ReactNode }) {
  const [said, run, busy] = useActionState(action, {});
  return (
    <form action={run} className={s.form}>
      {children}
      <button type="submit" className="btn btn-red" disabled={busy}>
        {busy ? "ثانية…" : button}
      </button>
      <p role="status" className={said.error ? s.bad : s.good}>
        {said.error ?? said.ok}
      </p>
    </form>
  );
}
