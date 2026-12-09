"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, BookOpen, Check, ClipboardList, Clock3, Eye, Layers3 } from "lucide-react";
import { saveFirstYearSa2Sports } from "@/app/alumno/sa2/actions";
import { Sa2Layout } from "@/components/sa2-layout";
import { Sa2SectionNav } from "@/components/sa2-section-nav";
import { FirstYearSa2Comparison } from "@/components/first-year-sa2-comparison";
import { FirstYearSa2Introduction } from "@/components/first-year-sa2-introduction";
import { firstYearSa2Assessments, firstYearSa2Sports, firstYearSa2Steps, type FirstYearSa2Choice, type FirstYearSa2SportCode, type FirstYearSa2Step } from "@/lib/first-year-sa2";

const actionClass = "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#1e6b4f] px-5 py-3 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700";
const secondaryClass = "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-bold text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700";
const sameChoice = (a: readonly string[], b: readonly string[]) => a.length === b.length && a.every(code => b.includes(code));

export function FirstYearSa2Workspace({ choice, initialStep = "deportes", preview = false }: { choice: FirstYearSa2Choice | null; initialStep?: FirstYearSa2Step; preview?: boolean }) {
  const [previewStep, setPreviewStep] = useState(initialStep);
  const step = preview ? previewStep : initialStep;
  const [saved, setSaved] = useState({ source: choice, value: choice });
  const current = saved.source === choice ? saved.value : choice;
  const [draft, setDraft] = useState<FirstYearSa2SportCode[] | null>(null);
  const selected = draft ?? current?.sportCodes ?? [];
  const dirty = !sameChoice(selected, current?.sportCodes ?? []);
  const [busy, setBusy] = useState(false);
  const inFlight = useRef(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const picked = firstYearSa2Sports.filter(sport => current?.sportCodes.includes(sport.code));
  const stepIndex = firstYearSa2Steps.findIndex(item => item.id === step);

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ""; };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  function beforeNavigate(event: { preventDefault: () => void }) {
    if (busy) event.preventDefault();
    else if (dirty) {
      if (window.confirm("Tu elección tiene cambios sin guardar. ¿Salir y descartarlos?")) { setDraft(null); setError(""); setMessage(""); }
      else event.preventDefault();
    }
  }
  function changePreviewStep(next: FirstYearSa2Step) {
    if (busy) return;
    setPreviewStep(next); setError(""); setMessage("");
  }
  function toggle(code: FirstYearSa2SportCode) {
    setError(""); setMessage("");
    if (selected.includes(code)) setDraft(selected.filter(item => item !== code));
    else if (selected.length >= 2) setError("Ya has elegido dos deportes. Desmarca uno antes de elegir otro.");
    else setDraft([...selected, code]);
  }
  async function save() {
    if (inFlight.current || !selected.length) return;
    inFlight.current = true; setBusy(true); setError(""); setMessage("");
    try {
      const result = preview ? { sportCodes: selected, updatedAt: new Date().toISOString() } : await saveFirstYearSa2Sports(selected);
      setSaved({ source: choice, value: result }); setDraft(null);
      setMessage(preview ? "Elección aplicada a esta vista previa. Puedes recorrer los pasos; no se ha creado ninguna entrega de alumnado." : "Tu elección está guardada. Puedes consultar el pretest o cambiar tus deportes desde este paso.");
    } catch { setError("No se ha podido confirmar tu elección. Los deportes marcados se conservan en pantalla. Comprueba la conexión y vuelve a guardar."); }
    finally { inFlight.current = false; setBusy(false); }
  }
  function StepLink({ to, children, primary = false }: { to: FirstYearSa2Step; children: React.ReactNode; primary?: boolean }) {
    return preview ? <button type="button" className={primary ? actionClass : secondaryClass} onClick={() => changePreviewStep(to)}>{children}</button> : <Link onClick={beforeNavigate} prefetch={false} href={`/alumno/sa2?paso=${to}`} className={primary ? actionClass : secondaryClass}>{children}</Link>;
  }

  return <Sa2Layout className={step === "deportes" && selected.length ? "pb-56 sm:pb-8" : ""} navigation={<Sa2SectionNav step={step} onStep={preview ? changePreviewStep : undefined} onBeforeNavigate={beforeNavigate}/>}>
    {preview && <section className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-amber-950"><div className="flex items-start gap-3"><Eye size={21} className="mt-1 shrink-0" aria-hidden="true"/><div><h2 className="font-extrabold">Vista previa del profesorado</h2><p className="mt-1 text-sm leading-6">Prueba uno o dos deportes y recorre la unidad. Las elecciones de esta vista son locales y no crean registros ni calificaciones.</p><Link className="mt-2 inline-flex min-h-10 items-center text-sm font-bold underline" href="/profesor/sa2">Volver al panel de SA2</Link></div></div></section>}
    {step === "deportes" && <FirstYearSa2Introduction/>}
    <header className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-extrabold uppercase tracking-widest text-[#1e6b4f]">Paso {stepIndex + 1} de 6</p><h2 id={step === "deportes" ? "sa2-deportes" : undefined} tabIndex={step === "deportes" ? -1 : undefined} className="mt-2 text-2xl font-black tracking-tight sm:text-3xl">{step === "deportes" ? "Elige tus deportes" : firstYearSa2Steps[stepIndex].title}</h2><p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">{step === "deportes" ? "Escoge uno o dos deportes. Tu punto de partida, el entrenamiento y la comparación final se organizarán por cada deporte elegido." : firstYearSa2Steps[stepIndex].description}</p></div>{step !== "deportes" && <StepLink to="deportes">Cambiar mis deportes</StepLink>}</header>
    {message && <p role="status" className="rounded-xl bg-emerald-50 p-4 text-sm font-bold text-emerald-900">{message}</p>}
    {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-bold text-red-800">{error}</p>}
    {step === "deportes" ? <>
      <fieldset disabled={busy} aria-describedby="sa2-choice-help"><legend className="sr-only">Elige uno o dos deportes para SA2</legend><p id="sa2-choice-help" role="status" className="mb-4 text-sm text-slate-600"><strong>{selected.length}/2 deportes seleccionados.</strong> Para cambiar uno, desmárcalo y elige otro.</p><div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">{firstYearSa2Sports.map(sport => {
        const checked = selected.includes(sport.code);
        return <label key={sport.code} className={`group relative flex min-h-44 cursor-pointer sm:min-h-52 flex-col overflow-hidden rounded-3xl border-2 bg-white p-4 transition sm:p-5 focus-within:ring-2 focus-within:ring-emerald-700 focus-within:ring-offset-2 ${checked ? "border-emerald-600 shadow-md" : "border-slate-200 hover:border-emerald-300"}`}><div aria-hidden="true" className={`absolute -right-7 -top-7 h-32 w-32 rounded-full ${sport.color}`}/><div className="relative flex items-start justify-between gap-3"><span aria-hidden="true" className="text-4xl leading-none sm:text-5xl">{sport.symbol}</span><input type="checkbox" aria-label={sport.name} checked={checked} onChange={() => toggle(sport.code)} className="h-6 w-6 accent-emerald-700"/></div><span className="relative mt-5 text-lg font-black sm:mt-6 sm:text-xl">{sport.name}</span><span className="mt-1 text-xs text-slate-600">{sport.family}</span><span className={`mt-4 flex items-center gap-2 text-xs font-bold ${checked ? "text-emerald-800" : "text-slate-500"}`}>{checked && <Check size={15} aria-hidden="true"/>}{checked ? "Seleccionado" : "Elegir deporte"}</span></label>;
      })}</div></fieldset>
      <section className={`card flex flex-wrap items-center justify-between gap-3 p-4 sm:gap-4 sm:p-5 ${selected.length ? "fixed bottom-[calc(4.5rem+env(safe-area-inset-bottom))] left-4 right-4 z-40 shadow-lg sm:static sm:shadow-none" : ""}`}><div><h3 className="font-extrabold">Tu elección</h3><p className="mt-1 text-sm text-slate-600">{selected.length ? firstYearSa2Sports.filter(sport => selected.includes(sport.code)).map(sport => sport.name).join(" · ") : "Elige al menos un deporte para continuar."}</p><p className="mt-1 text-xs text-slate-500">{dirty ? "Cambios sin guardar." : current ? preview ? "Elección de prueba aplicada." : "Elección guardada en tu cuenta." : "Todavía no has guardado una elección."}</p></div><div className="flex flex-wrap gap-3">{dirty && current && <button type="button" className={secondaryClass} disabled={busy} onClick={() => {setDraft(null);setError("");setMessage("");}}>Descartar cambios</button>}{(!current || dirty) && <button type="button" className={actionClass} disabled={busy || !selected.length || !dirty} onClick={() => void save()}>{busy ? "Guardando elección…" : preview ? "Probar esta elección" : "Guardar elección"}</button>}{current && !dirty && <StepLink primary to="inicial">Ver mi pretest <ArrowRight size={17} aria-hidden="true"/></StepLink>}</div></section>
      <section className="card p-5 sm:p-6"><h3 className="flex items-center gap-2 font-extrabold"><Layers3 size={20} aria-hidden="true"/>Así será tu recorrido</h3><ol className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{firstYearSa2Steps.map((item, index) => <li key={item.id} className="rounded-2xl bg-slate-50 p-4"><p className="font-bold">{index + 1}. {item.title}</p><p className="mt-1 text-sm leading-6 text-slate-600">{item.description}</p><p className="mt-2 text-xs font-semibold text-slate-500">{item.id === "deportes" ? current ? preview ? "Elección de prueba aplicada" : "Elección guardada" : "Disponible" : "Contenido en preparación"}</p></li>)}</ol></section>
    </> : !picked.length ? <section className="card space-y-4 p-6"><h3 className="font-extrabold">Primero, elige tus deportes</h3><p className="text-sm leading-6 text-slate-600">Guarda uno o dos deportes para ver el recorrido correspondiente a tu elección.</p><StepLink primary to="deportes">Elegir deportes <ArrowRight size={17} aria-hidden="true"/></StepLink></section> : <>
      <div className="flex flex-wrap gap-2" aria-label="Deportes de mi recorrido">{picked.map(sport => <span key={sport.code} className="rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-bold text-emerald-900"><span aria-hidden="true" className="mr-2">{sport.symbol}</span>{sport.name}</span>)}</div>
      <p className="rounded-xl bg-slate-100 p-4 text-sm leading-6 text-slate-600"><Clock3 className="mr-2 inline" size={17} aria-hidden="true"/>Este apartado está en preparación. El profesorado definirá las pruebas, las consignas y los criterios antes de que tengas que realizarlo.</p>
      {(step === "inicial" || step === "final") && picked.map(sport => <section key={sport.code} aria-label={`${sport.name} · ${step === "inicial" ? "Pretest" : "Postest"}`} className="card p-5 sm:p-6"><h3 className="text-xl font-black"><span aria-hidden="true" className="mr-2">{sport.symbol}</span>{sport.name} · {step === "inicial" ? "Pretest" : "Postest"}</h3><p className="mt-2 text-sm text-slate-600">{step === "inicial" ? "Antes de entrenar: conoce tu punto de partida en estas tres partes." : "Después de entrenar: repite las tres partes para compararlas con tu punto de partida."}</p><div className="mt-5 grid gap-4 lg:grid-cols-3">{firstYearSa2Assessments.map((assessment, index) => <article key={assessment.id} className="rounded-2xl border border-slate-200 bg-slate-50 p-5"><span className="text-xs font-bold text-emerald-800">{index + 1}. {assessment.id === "tecnico" ? "Parte práctica" : "Conocimientos"}</span><h4 className="mt-2 font-extrabold">{assessment.title}</h4><p className="mt-2 text-sm leading-6 text-slate-600">{assessment.description}</p><p className="mt-4 rounded-lg bg-white p-3 text-xs font-bold text-slate-500">{assessment.id === "tecnico" ? "Pruebas técnicas por definir" : "Test por definir"}</p></article>)}</div></section>)}
      {step === "programa" && picked.map(sport => <section key={sport.code} className="card p-5 sm:p-6"><h3 className="text-xl font-black"><span aria-hidden="true" className="mr-2">{sport.symbol}</span>Programa de {sport.name}</h3><p className="mt-2 text-sm text-slate-600">Espacio reservado para el programa de entrenamiento de este deporte.</p><dl className="mt-5 grid gap-3 sm:grid-cols-2">{["Objetivo de mejora", "Fundamentos que voy a entrenar", "Tareas y progresión", "Organización, material y seguridad"].map(label => <div key={label} className="rounded-xl border border-dashed border-slate-300 p-4"><dt className="text-sm font-bold">{label}</dt><dd className="mt-2 text-xs text-slate-500">Plantilla pendiente de concretar</dd></div>)}</dl></section>)}
      {step === "sesion" && <section className="card p-5 sm:p-6"><ClipboardList className="text-emerald-700" size={28} aria-hidden="true"/><h3 className="mt-3 text-xl font-black">La sesión que voy a realizar</h3><p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">Aquí encontrarás la consigna, la plantilla para preparar tu sesión práctica y la forma de entregarla. Lo definiremos antes de comenzar esta tarea.</p><div className="mt-5 grid gap-3 sm:grid-cols-3">{["Consigna y objetivos", "Planificación de la sesión", "Realización y entrega"].map(label => <div key={label} className="rounded-xl border border-dashed border-slate-300 p-4"><p className="font-bold">{label}</p><p className="mt-2 text-xs text-slate-500">En preparación</p></div>)}</div></section>}
      {step === "progreso" && picked.map(sport => <section key={sport.code} className="card p-5 sm:p-6"><h3 className="text-xl font-black"><span aria-hidden="true" className="mr-2">{sport.symbol}</span>Mi evolución en {sport.name}</h3><p className="mt-2 text-sm leading-6 text-slate-600">Comparación personal entre pretest y postest. Cada prueba se mostrará con su propia unidad y sus criterios.</p><div className="mt-5 grid gap-4 lg:grid-cols-3">{firstYearSa2Assessments.map(assessment => <FirstYearSa2Comparison key={assessment.id} title={assessment.title} initial={null} final={null} unit=""/>)}</div></section>)}
      <nav className="flex flex-wrap justify-between gap-3" aria-label="Continuar mi recorrido"><StepLink to={firstYearSa2Steps[Math.max(0,stepIndex - 1)].id}>Volver: {firstYearSa2Steps[Math.max(0,stepIndex - 1)].title}</StepLink>{stepIndex < firstYearSa2Steps.length - 1 && <StepLink to={firstYearSa2Steps[stepIndex + 1].id}>Siguiente: {firstYearSa2Steps[stepIndex + 1].title} <ArrowRight size={17} aria-hidden="true"/></StepLink>}</nav>
    </>}
    <aside className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4"><BookOpen className="mt-1 shrink-0 text-emerald-700" size={20} aria-hidden="true"/><p className="text-sm leading-6 text-slate-600"><strong>Teoría de apoyo.</strong> Los materiales de los deportes se incorporarán junto con los tests. Las tareas de esta unidad serán la evaluación inicial y final, el programa de entrenamiento y la sesión práctica.</p></aside>
  </Sa2Layout>;
}
