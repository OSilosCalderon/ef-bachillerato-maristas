"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { loadSa4Workspace, loadSa4LiveResults } from "@/app/alumno/2bach/sa4/actions";
import { Sa4EventEditor, eventButton, eventControl } from "@/components/sa4-event-editor";
import { Sa4LogoContest } from "@/components/sa4-logo-contest";
import { Sa4Tournament } from "@/components/sa4-tournament";
import { Sa4TournamentCalendar } from "@/components/sa4-tournament-calendar";
import { Sa4DelegationStandings } from "@/components/sa4-delegation-standings";
import { Sa4EventAccess, Sa4EventFollowUp, sa4LiveViews } from "@/components/sa4-event-hub";
import { delegationStandings, eventSteps, mergeLogoUpdates, mergeCompetitionUpdates, readStep, type EventStep, type EventWorkspace, type LogoUpdates, type SavedStep } from "@/lib/sa4-event";

type EventView = "team" | "logos" | "activities" | "standings" | "calendar" | "results" | "brackets" | "followup";

export function Sa4EventWorkspace({ courseId, initialView = "team", eventOnly = false }: { courseId?: string; initialView?: EventView; eventOnly?: boolean }) {
  const [workspace, setWorkspace] = useState<EventWorkspace | null>(null);
  const [country, setCountry] = useState("");
  const [step, setStep] = useState<EventStep>("identity");
  const [view, setView] = useState<EventView>(eventOnly ? "followup" : initialView);
  const [attempt, setAttempt] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [liveStatus, setLiveStatus] = useState("Actualización automática cada 8 segundos");
  const [version, setVersion] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const logosUpdated = useCallback((updates: LogoUpdates) => {
    setWorkspace((current) => current && mergeLogoUpdates(current, updates));
  }, []);
  const updateWorkspace = useCallback((update: (current: EventWorkspace) => EventWorkspace) => {
    setWorkspace((current) => current && update(current));
  }, []);

  useEffect(() => {
    let active = true;
    loadSa4Workspace(courseId).then(({ data, error }) => {
      if (!active) return;
      if (error || !data) throw new Error(error || "No se ha podido cargar el evento. Reintenta.");
      setWorkspace(data); setCountry((previous) => previous || data.countryCode || data.delegations[0]?.country_code || "");
      setDirty(false); setVersion((current) => current + 1);
    }).catch((cause) => { if (active) setError(cause instanceof Error ? cause.message : "No se ha podido cargar. Reintenta."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [courseId, attempt]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ""; };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  useEffect(() => {
    if (!workspace?.courseId || loading || dirty || busy) return;
    let active = true;
    const timer = window.setInterval(async () => {
      const result = await loadSa4LiveResults(workspace.courseId);
      if (!active) return;
      if (result.error || !result.data) {setLiveStatus(result.error || "No se ha confirmado la actualización. Pulsa Actualizar evento.");return;}
      setWorkspace(current => current && mergeCompetitionUpdates(current,result.data));
      setLiveStatus("Actualización automática cada 8 segundos");
    },8000);
    return () => {active=false;window.clearInterval(timer);};
  },[workspace?.courseId,loading,dirty,busy]);

  function canLeave() { return !busy && (!dirty || window.confirm("Hay cambios sin guardar en este paso. ¿Descartarlos y continuar?")); }
  function refresh() {
    if (!canLeave()) return;
    setLoading(true); setError(""); setAttempt((current) => current + 1);
  }
  function change(action: () => void) {
    if (!canLeave()) return;
    setDirty(false); action();
    requestAnimationFrame(() => heading.current?.focus());
  }
  function saved(row: SavedStep) {
    setWorkspace((current) => current && ({ ...current,
      steps: [...current.steps.filter((item) => item.country_code !== row.country_code || item.step !== row.step), row],
      projectVersions: { ...current.projectVersions, [row.country_code]: row.updated_at },
    }));
  }

  if (loading) return <p role="status" className="card p-6 text-sm text-slate-600">Cargando el evento y las propuestas guardadas…</p>;
  if (error || !workspace) return <section className="card space-y-4 p-6"><h2 className="text-xl font-extrabold">No se ha podido abrir el evento</h2>
    <p role="alert" className="text-sm text-red-700">{error || "Reintenta la carga para abrir las propuestas de los equipos."}</p>
    <button type="button" className={eventButton} onClick={refresh}>Reintentar carga</button>
  </section>;
  const team = workspace.delegations.find((item) => item.country_code === country);
  const codes = workspace.delegations.map((item) => item.country_code);
  const tournament = view === "brackets" ? delegationStandings(workspace.delegations, workspace.steps).activities.find(activity => activity.organizer === country) : null;

  return <div className="space-y-5">
    <section className="card space-y-4 p-5 sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-3"><div>
        <h2 ref={heading} tabIndex={-1} className="text-2xl font-extrabold">{eventOnly ? sa4LiveViews.find(item => item.id === view)?.title ?? "Evento en directo" : "Olimpiada de ocho deportes"}</h2>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">{eventOnly ? "Accede desde aquí a la clasificación general, los cuadros, los marcadores y el estado de cada torneo." : "Ocho países organizan una prueba cada uno y compiten entre sí. Completad los pasos de vuestra delegación y consultad las propuestas de las demás."}</p>
      </div><button type="button" className={eventButton} onClick={refresh}>Actualizar evento</button></div>
      <p role="status" className="text-xs leading-5 text-slate-600">{dirty || busy ? "La actualización automática espera a que se guarden tus cambios." : liveStatus}</p>
      {!eventOnly && <Link onClick={(event) => { if (!canLeave()) event.preventDefault(); }} href={workspace.teacher ? "/profesor/2bach/sa4/evento" : "/alumno/2bach/sa4/evento"} className="inline-flex min-h-11 items-center rounded-xl bg-emerald-800 px-5 py-3 text-sm font-bold text-white">Abrir evento en directo</Link>}
      {!workspace.teacher && !eventOnly && <Link onClick={(event) => { if (!canLeave()) event.preventDefault(); }} href="/alumno/2bach/sa4/teoria" className="inline-block min-h-11 py-2.5 text-sm font-bold text-[#164c3a] underline">Teoría, autoevaluación y reflexión individual</Link>}
      {eventOnly ? <Sa4EventAccess view={view} onOpen={next => change(() => setView(next))}/> : <div role="group" aria-label="Vistas del evento" className="flex flex-wrap gap-2">
        {([['results', 'Resultados en directo'], ['team', 'Trabajo por delegación'], ['logos', 'Concurso de logos'], ['activities', 'Las ocho actividades'], ['standings', 'Clasificación total'], ['calendar', 'Calendario de torneos']] as const).map(([id, title]) => <button type="button" key={id}
          className="min-h-11 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-bold text-slate-700 aria-pressed:border-emerald-700 aria-pressed:bg-emerald-50 aria-pressed:text-emerald-900"
          aria-pressed={view === id} onClick={() => change(() => setView(id))}>{title}</button>)}
      </div>}
      {!workspace.teacher && !workspace.countryCode && <p role="status" className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">Tu cuenta está pendiente de asignar a una delegación. Puedes consultar el evento. Pide al profesor que revise tu equipo para poder editar y votar.</p>}
    </section>
    {(view === "team" || view === "results" || view === "brackets") && <>
      <section className="card space-y-4 p-5 sm:p-7">
        <div className="max-w-lg"><label className="text-sm font-bold" htmlFor="sa4-country">{view === "results" ? "Torneo que quieres consultar o puntuar" : view === "brackets" ? "Torneo que quieres consultar" : "Delegación que estás consultando"}</label>
          <select id="sa4-country" className={eventControl} value={country} onChange={(event) => change(() => setCountry(event.target.value))}>
            {workspace.delegations.map((item) => <option key={item.country_code} value={item.country_code}>{item.country}{view !== "team" ? ` · ${readStep(workspace.steps, item.country_code, "sport", codes).sport || "Deporte por elegir"}` : ""}{item.country_code === workspace.countryCode ? " · Mi equipo" : ""}</option>)}
          </select>
        </div>
        {view === "results" && <p className="text-sm leading-6 text-slate-600">{workspace.teacher ? "Elige el torneo e introduce el marcador de cada delegación. Puedes registrar y corregir los resultados de todos los torneos." : "Elige el torneo para seguir sus resultados. Tu delegación puede registrar los marcadores del torneo que organiza."} Los marcadores se guardan automáticamente. La clasificación del torneo se recalcula al introducir ambos resultados; los puntos generales se suman cuando termina la competición.</p>}
        {view === "brackets" && <><p className="text-sm leading-6 text-slate-600">Selecciona el torneo para ver sus enfrentamientos y clasificación. «Proyectar cuadro» amplía la vista para seguir los partidos en clase.</p><button type="button" className={eventButton} onClick={() => change(() => setView("results"))}>Abrir resultados de este torneo</button></>}
        {view === "team" && team && <p className="text-sm leading-6 text-slate-600">{team.members.join(" · ")}</p>}
        <p role="status" className="text-sm font-semibold text-[#164c3a]">{dirty ? "Cambios pendientes de guardar en este paso." : view !== "team" ? "Los resultados guardados se comparten con las demás pantallas cada 8 segundos." : "Los pasos guardados están disponibles para todos los integrantes. Actualizad el evento para ver los últimos cambios del equipo."}</p>
        {view === "team" && !eventOnly && <nav aria-label="Pasos para crear el evento" className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {eventSteps.map((item, index) => <button type="button" key={item.id} aria-current={step === item.id ? "step" : undefined}
            onClick={() => change(() => setStep(item.id))} className="min-h-14 rounded-xl border border-slate-200 p-3 text-left text-sm font-bold text-slate-700 aria-[current=step]:border-emerald-700 aria-[current=step]:bg-emerald-50">
            {index + 1}. {item.title}<span className="mt-1 block text-xs font-normal">{workspace.steps.some((row) => row.country_code === country && row.step === item.id) ? "Con datos guardados" : "Pendiente"}</span>
          </button>)}
        </nav>}
      </section>
      {view !== "brackets" && country && <Sa4EventEditor key={`${country}-${view === "results" ? "results" : step}-${version}`} workspace={workspace} country={country} step={view === "results" ? "results" : step} onSaved={saved} liveStatus={liveStatus} onDirty={setDirty} onBusy={setBusy}/>}
      {view === "brackets" && (tournament?.configured ? <section className="card min-w-0 p-4 sm:p-6"><Sa4Tournament key={country} teams={workspace.delegations} config={readStep(workspace.steps, country, "competition", codes)} scores={readStep(workspace.steps, country, "results", codes).scores} title={`${team?.country} · ${readStep(workspace.steps, country, "sport", codes).sport || "Torneo"}`}/></section> : <p role="status" className="card p-6 text-sm text-slate-600">El cuadro de este torneo todavía no está preparado. El equipo organizador debe guardar un formato válido con las ocho delegaciones en «Creación del evento».</p>)}
    </>}
    {view === "logos" && <Sa4LogoContest workspace={workspace} onChange={updateWorkspace} onDirty={setDirty} onBusy={setBusy} onLogosUpdated={logosUpdated}/>}
    {view === "calendar" && <Sa4TournamentCalendar workspace={workspace} onOpen={(code, selectedStep) => change(() => { setCountry(code); setStep(selectedStep); setView(eventOnly && selectedStep === "results" ? "results" : eventOnly && selectedStep === "competition" ? "brackets" : "team"); })}/>}
    {view === "standings" && <Sa4DelegationStandings workspace={workspace}/>}
    {view === "followup" && <Sa4EventFollowUp workspace={workspace} onOpen={(code, next) => change(() => { setCountry(code); setView(next); })}/>}
    {view === "activities" && <div className="grid items-start gap-4 lg:grid-cols-2">
      {workspace.delegations.map((delegation) => {
        const sport = readStep(workspace.steps, delegation.country_code, "sport", codes);
        const competition = readStep(workspace.steps, delegation.country_code, "competition", codes);
        const results = readStep(workspace.steps, delegation.country_code, "results", codes);
        return <article key={delegation.country_code} className="card min-w-0 space-y-3 p-5">
          <h3 className="text-lg font-extrabold">{delegation.country} · {sport.sport || "Actividad por elegir"}</h3>
          <p className="whitespace-pre-wrap text-sm leading-6 text-slate-600">{sport.objective || "La delegación está preparando su propuesta."}</p>
          <button type="button" className={eventButton} onClick={() => change(() => { setCountry(delegation.country_code); setStep("sport"); setView("team"); })}>Ver reglamento y organización</button>
          {workspace.steps.some((row) => row.country_code === delegation.country_code && row.step === "competition") && <details><summary className="min-h-11 cursor-pointer py-3 text-sm font-bold">Cuadro y clasificación</summary>
            <Sa4Tournament teams={workspace.delegations} config={competition} scores={results.scores} title={`${delegation.country} · ${sport.sport || "Deporte"}`}/>
          </details>}
        </article>;
      })}
    </div>}
    {eventOnly && <div className="flex flex-wrap gap-3"><button type="button" className={eventButton} onClick={() => change(() => setView("calendar"))}>Consultar calendario y reglamentos</button><Link onClick={event => { if (!canLeave()) event.preventDefault(); }} href={workspace.teacher ? "/profesor/2bach/sa4" : "/alumno/2bach/sa4/proyecto"} className="inline-flex min-h-11 items-center px-4 py-2 text-sm font-bold text-emerald-900 underline">Ir a la preparación del evento</Link></div>}
  </div>;
}
