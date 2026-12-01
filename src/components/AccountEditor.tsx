"use client";

import { FormEvent, useState } from "react";
import { authService } from "@/services/authService";

type AccountUser = { id: number; name: string; email: string; phone?: string | null; role: string };

export function AccountEditor({ user, onSaved }: { user: AccountUser; onSaved: (user: AccountUser) => void }) {
  const [form, setForm] = useState({ name: user.name, email: user.email, phone: user.phone ?? "" });
  const [editing, setEditing] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [saving, setSaving] = useState(false);
  const update = (field: keyof typeof form, value: string) => setForm((current) => ({ ...current, [field]: value }));

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const auth = JSON.parse(localStorage.getItem("petly-auth") ?? "null");
    if (!auth?.token) return;
    setSaving(true); setFeedback("");
    try {
      const updated = await authService.update(user.id, form, auth.token);
      const nextUser = { ...user, name: updated.name, email: updated.email, phone: updated.phone };
      localStorage.setItem("petly-auth", JSON.stringify({ ...auth, user: nextUser }));
      window.dispatchEvent(new Event("petly-auth-changed")); onSaved(nextUser); setEditing(false); setFeedback("Dados atualizados.");
    } catch (error) { setFeedback(error instanceof Error ? error.message : "Não foi possível atualizar seus dados."); }
    finally { setSaving(false); }
  }

  if (!editing) return <div className="mt-6 flex items-center justify-between border-t border-petly-line pt-5"><div><span className="text-xs font-bold uppercase tracking-wider text-petly-muted">Telefone para contato</span><p className="mt-1 text-sm">{user.phone || "Ainda não cadastrado"}</p></div><button type="button" onClick={() => setEditing(true)} className="rounded-full border border-petly-line px-4 py-2 text-sm font-semibold text-petly-ink hover:bg-petly-cream">Editar dados</button></div>;

  return <form onSubmit={submit} className="mt-6 space-y-4 border-t border-petly-line pt-5"><div className="grid gap-4 sm:grid-cols-2"><label className="text-xs font-bold uppercase tracking-wider text-petly-muted">Nome<input value={form.name} onChange={(event) => update("name", event.target.value)} required className="mt-2 h-11 w-full rounded-xl border border-petly-line px-3 text-sm font-normal outline-none focus:border-petly-accent" /></label><label className="text-xs font-bold uppercase tracking-wider text-petly-muted">E-mail<input value={form.email} onChange={(event) => update("email", event.target.value)} type="email" required className="mt-2 h-11 w-full rounded-xl border border-petly-line px-3 text-sm font-normal outline-none focus:border-petly-accent" /></label></div><label className="block text-xs font-bold uppercase tracking-wider text-petly-muted">Telefone<input value={form.phone} onChange={(event) => update("phone", event.target.value)} type="tel" minLength={10} required className="mt-2 h-11 w-full rounded-xl border border-petly-line px-3 text-sm font-normal outline-none focus:border-petly-accent" placeholder="(11) 99999-9999" /></label><div className="flex items-center gap-3"><button disabled={saving} className="rounded-full bg-petly-ink px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60">{saving ? "Salvando..." : "Salvar alterações"}</button><button type="button" onClick={() => setEditing(false)} className="rounded-full border border-petly-line px-5 py-2.5 text-sm font-semibold text-petly-muted">Cancelar</button>{feedback && <span className="text-sm text-petly-muted">{feedback}</span>}</div></form>;
}
