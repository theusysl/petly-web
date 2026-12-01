"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Brand } from "@/components/Brand";
import { Icon } from "@/components/Icon";
import { petService, type ApiPet } from "@/services/petService";
import { notificationService } from "@/services/notificationService";
import { adoptionService } from "@/services/adoptionService";

export default function PetPage({ params }: { params: Promise<{ id: string }> }) {
  const [pet, setPet] = useState<ApiPet | null>(null);
  const [error, setError] = useState("");
  const [contactFeedback, setContactFeedback] = useState("");
  const [contactLoading, setContactLoading] = useState(false);
  const [adoptionFeedback, setAdoptionFeedback] = useState("");
  const [adoptionLoading, setAdoptionLoading] = useState(false);
  const [showSafetyModal, setShowSafetyModal] = useState(false);
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState(0);
  const [isZoomOpen, setIsZoomOpen] = useState(false);
  useEffect(() => { params.then(({ id }) => petService.getById(id).then(setPet).catch((e) => setError(e instanceof Error ? e.message : "Pet não encontrado."))); }, [params]);
  if (error) return <main className="min-h-screen bg-petly-cream p-8 text-center text-red-700">{error}</main>;
  if (!pet) return <main className="min-h-screen bg-petly-cream p-8 text-center text-petly-muted">Carregando pet...</main>;
  const photos = pet.photoUrls?.length ? pet.photoUrls : pet.photoUrl ? [pet.photoUrl] : [];
  const selectedPhoto = photos[selectedPhotoIndex] ?? photos[0];
  function showPhoto(index: number) { setSelectedPhotoIndex((index + photos.length) % photos.length); }
  function previousPhoto() { showPhoto(selectedPhotoIndex - 1); }
  function nextPhoto() { showPhoto(selectedPhotoIndex + 1); }
  const location = [pet.city && pet.state ? `${pet.city} - ${pet.state}` : pet.city || pet.state, pet.neighborhood].filter(Boolean).join(" · ");
  const petStatus = pet.status;
  const status = pet.status === "LOST" ? "Pet perdido" : pet.status === "FOUND" ? "Pet encontrado" : pet.status === "ADOPTED" ? "Pet adotado" : "Para adoção";
  const context = pet.status === "LOST"
    ? { title: `Ajude ${pet.name} a voltar para casa.`, text: "Se você viu este pet ou tem qualquer informação sobre seu paradeiro, entre em contato com a pessoa responsável pelo anúncio." }
    : pet.status === "FOUND"
      ? { title: `Ajude ${pet.name} a reencontrar sua família.`, text: "Você reconhece este pet? Entre em contato com a pessoa responsável para ajudar a confirmar sua identidade." }
      : pet.status === "ADOPTED"
        ? { title: `${pet.name} já encontrou um lar.`, text: "Este anúncio foi encerrado e não está mais recebendo novas solicitações." }
        : { title: `Conheça ${pet.name}.`, text: "A adoção é encaminhada diretamente com a pessoa ou organização responsável pelo animal." };
  const petId = pet.id;
  async function contactOwner() {
    const auth = JSON.parse(localStorage.getItem("petly-auth") ?? "null");
    if (!auth?.token) { setContactFeedback("Entre na sua conta para enviar seu telefone ao responsável."); return; }
    setShowSafetyModal(true);
  }
  async function requestAdoption() {
    const auth = JSON.parse(localStorage.getItem("petly-auth") ?? "null");
    if (!auth?.token) { setAdoptionFeedback("Entre na sua conta para demonstrar interesse."); return; }
    setShowSafetyModal(true);
  }
  async function continueToWhatsapp() {
    const auth = JSON.parse(localStorage.getItem("petly-auth") ?? "null");
    if (!auth?.token) { setShowSafetyModal(false); setAdoptionFeedback("Entre na sua conta para demonstrar interesse."); return; }
    setAdoptionLoading(true); setAdoptionFeedback("");
    setContactLoading(true); setContactFeedback("");
    try {
      if (petStatus === "AVAILABLE") {
        try { await adoptionService.create(petId, auth.token); } catch (requestError) { if (!(requestError instanceof Error && requestError.message.includes("já solicitou"))) throw requestError; }
      }
      await notificationService.contact(petId, auth.token);
      const { url } = await petService.whatsapp(String(petId), auth.token);
      window.location.href = url;
    }
    catch (requestError) {
      const message = requestError instanceof Error ? requestError.message : "Não foi possível abrir o contato.";
      if (petStatus === "LOST" || petStatus === "FOUND") setContactFeedback(message); else setAdoptionFeedback(message);
    }
    finally { setAdoptionLoading(false); setContactLoading(false); setShowSafetyModal(false); }
  }
  return <main className="min-h-screen bg-petly-cream text-petly-ink">
    <section className="mx-auto max-w-6xl px-5 pb-20 pt-8 md:px-8 md:pt-14">
      <div className="grid overflow-hidden rounded-3xl border border-petly-line bg-white shadow-sm lg:grid-cols-[1.05fr_.95fr]">
        <div className={photos.length > 1 ? "bg-petly-mint p-3 md:p-4" : "relative min-h-full bg-petly-mint"}>
          <div className={`relative h-full min-h-[380px] overflow-hidden bg-petly-mint lg:min-h-[570px] ${photos.length > 1 ? "rounded-2xl" : ""}`}>{selectedPhoto ? <button type="button" onClick={() => setIsZoomOpen(true)} className="absolute inset-0 h-full w-full cursor-zoom-in"><img src={selectedPhoto} alt={pet.name} className="h-full w-full object-cover object-center" /></button> : <div className="absolute inset-0 bg-gradient-to-br from-petly-mint via-white to-petly-peach" />}<div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-petly-ink/45 via-transparent to-transparent" /><span className="absolute left-5 top-5 rounded-full bg-white/90 px-4 py-2 text-xs font-bold text-petly-accent backdrop-blur-sm">{status}</span>{photos.length > 1 && <><button type="button" onClick={previousPhoto} aria-label="Foto anterior" className="absolute left-4 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-petly-ink shadow-lg transition hover:bg-white"><Icon name="chevron-left" size={20} /></button><button type="button" onClick={nextPhoto} aria-label="Próxima foto" className="absolute right-4 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-petly-ink shadow-lg transition hover:bg-white"><Icon name="chevron-right" size={20} /></button><span className="absolute bottom-4 right-4 rounded-full bg-petly-ink/75 px-3 py-1.5 text-xs font-semibold text-white">{selectedPhotoIndex + 1} de {photos.length}</span></>}</div>
          {photos.length > 1 && <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-5">{photos.map((photo, index) => <button key={`${photo.slice(0, 24)}-${index}`} type="button" onClick={() => setSelectedPhotoIndex(index)} className={`overflow-hidden rounded-xl border-2 transition ${selectedPhotoIndex === index ? "border-petly-ink" : "border-transparent opacity-75 hover:opacity-100"}`} aria-label={`Ver foto ${index + 1}`}><img src={photo} alt="" className="aspect-square w-full object-cover" /></button>)}</div>}
        </div>
        <div className="flex flex-col justify-center p-7 md:p-12"><span className="text-[11px] font-bold uppercase tracking-[.18em] text-petly-accent">{status}</span><h1 className="mt-4 text-5xl font-semibold leading-tight tracking-[-.06em]">{context.title}</h1>{location && <p className="mt-4 text-sm font-semibold text-petly-accent">{location}</p>}<p className="mt-6 text-base leading-7 text-petly-muted">{pet.description || pet.name + " está esperando por uma família que possa oferecer carinho, segurança e um novo começo."}</p>
          <div className="mt-9 grid grid-cols-3 gap-3 border-y border-petly-line py-6 text-center"><div><strong className="block text-lg">{pet.species}</strong><span className="text-xs text-petly-muted">Espécie</span></div><div><strong className="block text-lg">{pet.breed || "Não informado"}</strong><span className="text-xs text-petly-muted">Raça</span></div><div><strong className="block text-lg">{pet.age ? pet.age + " anos" : "Não informado"}</strong><span className="text-xs text-petly-muted">Idade</span></div></div>
          <p className="mt-6 text-sm leading-6 text-petly-muted">{context.text}</p>{pet.status === "AVAILABLE" && <><button onClick={requestAdoption} disabled={adoptionLoading} className="mt-8 inline-flex w-fit items-center gap-2 rounded-full bg-petly-ink px-6 py-3 text-sm font-semibold text-white disabled:opacity-60">{adoptionLoading ? "Enviando..." : "Tenho interesse"} <Icon name="arrow" size={17} /></button>{adoptionFeedback && <p className="mt-3 max-w-md text-sm text-petly-muted">{adoptionFeedback}</p>}</>}{(pet.status === "LOST" || pet.status === "FOUND") && <><button onClick={contactOwner} disabled={contactLoading} className="mt-8 inline-flex w-fit items-center gap-2 rounded-full bg-petly-ink px-6 py-3 text-sm font-semibold text-white disabled:opacity-60">{contactLoading ? "Enviando..." : "Entrar em contato"} <Icon name="arrow" size={17} /></button>{contactFeedback && <p className="mt-3 max-w-md text-sm text-petly-muted">{contactFeedback}</p>}</>}
        </div>
      </div>
      {isZoomOpen && selectedPhoto && <div role="dialog" aria-modal="true" aria-label={`Foto ampliada de ${pet.name}`} className="fixed inset-0 z-50 grid place-items-center bg-petly-ink/85 p-5" onClick={() => setIsZoomOpen(false)}><button type="button" onClick={() => setIsZoomOpen(false)} aria-label="Fechar foto ampliada" className="absolute right-5 top-5 grid h-11 w-11 place-items-center rounded-full bg-white text-petly-ink"><Icon name="close" size={22} /></button><img src={selectedPhoto} alt={pet.name} className="max-h-[88vh] max-w-full rounded-2xl object-contain shadow-2xl" onClick={(event) => event.stopPropagation()} /></div>}
      {showSafetyModal && <div role="dialog" aria-modal="true" aria-labelledby="safety-title" className="fixed inset-0 z-50 grid place-items-center bg-petly-ink/50 p-5" onClick={() => setShowSafetyModal(false)}><div className="w-full max-w-lg rounded-3xl bg-white p-7 shadow-2xl md:p-9" onClick={(event) => event.stopPropagation()}><div className="flex items-start justify-between gap-5"><div><span className="text-[11px] font-bold uppercase tracking-[.18em] text-petly-accent">Antes de conversar</span><h2 id="safety-title" className="mt-3 text-3xl font-semibold tracking-[-.04em]">Cuide da sua segurança.</h2></div><button type="button" onClick={() => setShowSafetyModal(false)} aria-label="Fechar aviso" className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-petly-cream text-petly-ink"><Icon name="close" size={18} /></button></div><p className="mt-4 text-sm leading-6 text-petly-muted">O WhatsApp será aberto para você conversar com o responsável pelo anúncio. Antes de continuar:</p><ul className="mt-5 space-y-3 text-sm leading-6 text-petly-ink"><li className="flex gap-3"><span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-petly-accent" />Confirme se a pessoa e as informações do anúncio parecem legítimas.</li><li className="flex gap-3"><span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-petly-accent" />Não envie dinheiro, documentos ou dados sensíveis sem verificar a situação.</li><li className="flex gap-3"><span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-petly-accent" />Se precisar encontrar alguém, escolha um local público e vá acompanhado.</li></ul><div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end"><button type="button" onClick={() => setShowSafetyModal(false)} className="rounded-full border border-petly-line px-5 py-3 text-sm font-semibold text-petly-ink">Cancelar</button><button type="button" onClick={continueToWhatsapp} disabled={adoptionLoading || contactLoading} className="rounded-full bg-petly-ink px-5 py-3 text-sm font-semibold text-white disabled:opacity-60">{adoptionLoading || contactLoading ? "Abrindo..." : "Continuar para o WhatsApp"}</button></div></div></div>}
    </section>
  </main>;
}
