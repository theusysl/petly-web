"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AccountEditor } from "@/components/AccountEditor";
import { Brand } from "@/components/Brand";
import { Icon } from "@/components/Icon";
import { authService } from "@/services/authService";
import { notificationService, type PetContactNotification } from "@/services/notificationService";
import { petService, type ApiPet } from "@/services/petService";
import { adoptionService, type AdoptionRequest } from "@/services/adoptionService";

type AuthUser = { id: number; name: string; email: string; phone?: string | null; role: string };

export default function ProfilePage() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [pets, setPets] = useState<ApiPet[]>([]);
  const [notifications, setNotifications] = useState<PetContactNotification[]>([]);
  const [sentContacts, setSentContacts] = useState<PetContactNotification[]>([]);
  const [adoptionRequests, setAdoptionRequests] = useState<AdoptionRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    try {
      const auth = JSON.parse(localStorage.getItem("petly-auth") ?? "null");
      setUser(auth?.user ?? null);
      if (auth?.token) { notificationService.mine(auth.token).then(setNotifications).catch(() => setNotifications([])); notificationService.sent(auth.token).then(setSentContacts).catch(() => setSentContacts([])); adoptionService.mine(auth.token).then(setAdoptionRequests).catch(() => setAdoptionRequests([])); }
      if (auth?.user?.id) petService.list().then((data) => setPets(data.filter((pet) => Number(pet.ownerId) === Number(auth.user.id)))).finally(() => setLoading(false));
      else setLoading(false);
    } catch { setLoading(false); }
  }, []);

  function logout() { localStorage.removeItem("petly-auth"); window.dispatchEvent(new Event("petly-auth-changed")); window.location.href = "/"; }
  async function deleteAccount() { const auth = JSON.parse(localStorage.getItem("petly-auth") ?? "null"); if (!auth?.token || !user || !window.confirm("Excluir sua conta permanentemente? Essa ação não pode ser desfeita.")) return; setDeleting(true); try { await authService.remove(user.id, auth.token); logout(); } catch (error) { setDeleting(false); window.alert(error instanceof Error ? error.message : "Não foi possível excluir sua conta."); } }
  async function deletePet(pet: ApiPet) { const auth = JSON.parse(localStorage.getItem("petly-auth") ?? "null"); if (!auth?.token || !window.confirm(`Excluir ${pet.name}? Essa ação não pode ser desfeita.`)) return; try { await petService.remove(String(pet.id), auth.token); setPets((current) => current.filter((item) => item.id !== pet.id)); } catch (error) { window.alert(error instanceof Error ? error.message : "Não foi possível excluir este pet."); } }
  async function cancelAdoption(request: AdoptionRequest) { const auth = JSON.parse(localStorage.getItem("petly-auth") ?? "null"); if (!auth?.token || !window.confirm(`Remover sua solicitação para ${request.pet?.name ?? "este pet"}?`)) return; try { await adoptionService.remove(request.id, auth.token); setAdoptionRequests((current) => current.filter((item) => item.id !== request.id)); } catch (error) { window.alert(error instanceof Error ? error.message : "Não foi possível remover a solicitação."); } }
  async function contactAgain(petId: number, petName: string) { const auth = JSON.parse(localStorage.getItem("petly-auth") ?? "null"); if (!auth?.token || !window.confirm(`Você será direcionado ao WhatsApp do responsável por ${petName}. Encontre-se em local público e vá acompanhado. Continuar?`)) return; try { const { url } = await petService.whatsapp(String(petId), auth.token); window.location.href = url; } catch (error) { window.alert(error instanceof Error ? error.message : "Não foi possível abrir o contato."); } }

  if (!user) return <main className="min-h-screen bg-petly-cream px-5 py-6 text-petly-ink"><header className="mx-auto max-w-7xl"><Brand /></header><section className="mx-auto mt-24 max-w-md rounded-3xl bg-white p-8 text-center shadow-sm"><h1 className="text-2xl font-normal">Entre para acessar seu perfil</h1><p className="mt-3 text-sm text-petly-muted">Acompanhe seus pets, interesses e notificações em um só lugar.</p><Link className="mt-7 inline-flex rounded-full bg-petly-ink px-6 py-3 text-sm font-normal text-white" href="/login">Entrar no Petly</Link></section></main>;

  return (
    <main className="min-h-screen bg-petly-cream px-5 pb-24 text-petly-ink md:px-8">
      <section className="mx-auto max-w-7xl pb-12 pt-10">
        <span className="text-[11px] font-bold uppercase tracking-[.18em] text-petly-accent">
        Minha conta
        </span>
        <div className="mt-4 flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <h1 className="text-5xl font-normal tracking-[-.06em]">
              Olá, {user.name.split(" ")[0]}.
            </h1>
            <p className="mt-3 text-petly-muted">
              Gerencie seus dados, publicações e contatos.
            </p>
          </div>
          <button onClick={logout} className="w-fit rounded-full border border-petly-line bg-white px-5 py-2.5 text-sm font-normal text-petly-muted cursor-pointer">
            Sair da conta
          </button>
        </div>
      </section>
      <section className="mx-auto grid max-w-7xl gap-5 lg:grid-cols-[1.35fr_.65fr]">
        <div className="rounded-3xl bg-white p-7 shadow-sm md:p-9">
          <div className="flex items-center gap-5">
            <div className="grid h-16 w-16 place-items-center rounded-2xl bg-petly-mint text-2xl text-petly-accent">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <h2 className="text-xl font-normal">
                {user.name}
              </h2>
              <p className="text-sm text-petly-muted">
                {user.email}
              </p>
              <span className="mt-2 inline-block rounded-full bg-petly-mint px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-petly-accent">
                {user.role}
              </span>
            </div>
          </div>
          <AccountEditor user={user} onSaved={setUser} />
          <div className="mt-7 flex items-center justify-between">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-[.16em] text-petly-accent">
                Minhas publicações
              </span>
              <h2 className="mt-2 text-2xl font-normal">
                Pets cadastrados
              </h2>
            </div>
            <Link className="rounded-full bg-petly-ink px-4 py-2.5 text-sm font-normal text-white" href="/cadastrar-pet">
              Cadastrar pet
            </Link>
          </div>
      {loading && <p className="mt-7 rounded-xl bg-petly-cream p-6 text-sm text-petly-muted">
        Carregando suas publicações...</p>
      }{!loading && pets.length === 0 && <p className="mt-7 rounded-xl border border-dashed border-petly-line p-8 text-center text-sm text-petly-muted">
        Você ainda não cadastrou nenhum pet.</p>
      }{!loading && pets.length >
        0 && <div className="mt-6 divide-y divide-petly-line">
        {pets.map((pet) =>
        <div key={pet.id} className="flex items-center gap-4 py-4 first:pt-0 last:pb-0">
        <div className="h-14 w-14 overflow-hidden rounded-xl bg-petly-mint">
        {pet.photoUrl && <img src={pet.photoUrl} alt="" className="h-full w-full object-cover" />
      }</div>
      <div className="flex-1">
        <strong>
        {pet.name}</strong>
      <p className="text-xs text-petly-muted">
        {pet.species} · {pet.breed || "Sem raça definida"}</p>
      </div>
      <Link href={`/cadastrar-pet?edit=${pet.id}`} className="text-xs font-semibold text-petly-accent">Editar</Link>
      <button type="button" onClick={() => deletePet(pet)} className="text-xs font-semibold text-red-600 hover:text-red-800 cursor-pointer">Excluir</button>
      </div>
    )}</div>
      }</div>
      <aside className="space-y-5">
        <div className="rounded-3xl border border-petly-line bg-white p-7 shadow-sm">
          <span className="text-[11px] font-bold uppercase tracking-[.16em] text-petly-accent">Minhas interações</span>
          <h2 className="mt-2 text-xl font-normal">Solicitações e contatos</h2>
          <p className="mt-2 text-sm leading-6 text-petly-muted">Acompanhe os pets de outras pessoas que despertaram seu interesse.</p>
          <div className="mt-5 space-y-4">
            {adoptionRequests.map((request) => <article key={`adoption-${request.id}`} className="border-t border-petly-line pt-4">
              <div className="flex items-center gap-3"><div className="h-12 w-12 overflow-hidden rounded-xl bg-petly-mint">{request.pet?.photoUrl && <img src={request.pet.photoUrl} alt="" className="h-full w-full object-cover" />}</div><div><strong className="text-sm">{request.pet?.name ?? `Pet #${request.petId}`}</strong><p className="text-xs text-petly-muted">Solicitação de adoção · {request.status === "PENDING" ? "Pendente" : request.status === "APPROVED" ? "Aprovada" : "Recusada"}</p></div></div>
              <div className="mt-3 flex gap-2"><button type="button" onClick={() => contactAgain(request.petId, request.pet?.name ?? "este pet")} className="rounded-full bg-petly-ink px-3 py-2 text-xs font-semibold text-white">Entrar em contato</button>{request.status === "PENDING" && <button type="button" onClick={() => cancelAdoption(request)} className="rounded-full border border-red-200 px-3 py-2 text-xs font-semibold text-red-700">Remover solicitação</button>}</div>
            </article>)}
            {sentContacts.map((contact) => <article key={`contact-${contact.id}`} className="border-t border-petly-line pt-4"><strong className="text-sm">{contact.pet.name}</strong><p className="mt-1 text-xs text-petly-muted">Contato enviado · {contact.message}</p><button type="button" onClick={() => contactAgain(contact.pet.id, contact.pet.name)} className="mt-3 rounded-full bg-petly-ink px-3 py-2 text-xs font-semibold text-white">Entrar em contato novamente</button></article>)}
            {!adoptionRequests.length && !sentContacts.length && <p className="border-t border-petly-line pt-4 text-sm text-petly-muted">Você ainda não enviou solicitações ou contatos.</p>}
          </div>
        </div>
        <div className="rounded-3xl border border-petly-line bg-white p-7 shadow-sm">
        <div className="flex items-center gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-petly-peach text-petly-accent">
        <Icon name="sun" size={19} />
      </span>
      <div>
        <span className="text-[11px] font-bold uppercase tracking-[.16em] text-petly-accent">
        Notificações</span>
      <h2 className="mt-1 text-xl font-normal">
        {notifications.length ? `${notifications.length} contato${notifications.length === 1 ? "" : "s"} recebido${notifications.length === 1 ? "" : "s"}` : "Tudo tranquilo por aqui"}</h2>
      </div>
      </div>
      {notifications.length === 0 ? <p className="mt-5 text-sm leading-6 text-petly-muted">
        Quando alguém entrar em contato sobre um pet seu, você verá aqui.</p>
        : <div className="mt-5 space-y-4">
        {notifications.slice(0, 4).map((notification) =>
        <article key={notification.id} className="border-t border-petly-line pt-4 text-sm">
        <p className="leading-6">
        {notification.message}</p>
      <p className="mt-2 text-xs text-petly-muted">
        {notification.senderName} · {notification.senderPhone} · {notification.senderEmail}</p>
      <Link className="mt-2 inline-block text-xs font-semibold text-petly-accent" href={`/pets/${notification.pet.id}`}>
        Ver {notification.pet.name} →</Link>
      </article>
    )}</div>
      }</div>
        {["ADMIN", "ONG", "VET"].includes(user.role) && <Link href="/eventos/novo" className="block rounded-3xl bg-petly-ink p-7 text-white">
        <span className="text-[11px] font-bold uppercase tracking-[.16em] text-petly-mint">
          Sua atuação importa
        </span>
        <h2 className="mt-3 text-2xl font-normal">
          Organizar um evento
        </h2>
        <p className="mt-2 text-sm leading-6 text-white/70">
          Leve uma ação da sua organização para a agenda Petly.
        </p>
        <span className="mt-5 inline-block text-sm font-normal text-petly-mint">
          Criar evento →
        </span>
        </Link>
        }
          <div className="rounded-3xl border border-red-100 bg-red-50/50 p-7">
            <span className="text-[11px] font-bold uppercase tracking-[.16em] text-red-600">
              Zona de segurança
            </span>
            <h2 className="mt-2 text-lg font-normal text-red-900">
              Excluir conta
            </h2>
            <p className="mt-2 text-sm leading-6 text-red-800/70">
              Essa ação remove seu acesso permanentemente.
            </p>
            <button onClick={deleteAccount} disabled={deleting} className="mt-5 rounded-full border border-red-200 px-4 py-2 text-sm font-normal text-red-700 hover:bg-red-100 disabled:opacity-50 cursor-pointer">
              {deleting ? "Excluindo..." : "Excluir minha conta"}
            </button>
          </div>
        </aside>
      </section>
    </main>
  )
}
