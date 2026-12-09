"use client";

import { GitBranch, ListChecks, Radio, Trophy } from "lucide-react";
import { delegationStandings, type EventWorkspace } from "@/lib/sa4-event";
import { countryFlag, shortSportName, tournamentCalendar } from "@/lib/sa4-tournament-calendar";

export const sa4LiveViews = [
  { id: "standings", title: "Clasificación general", description: "Puntos y puestos de las ocho delegaciones.", icon: Trophy },
  { id: "brackets", title: "Cuadros de torneos", description: "Enfrentamientos, rondas y vista para proyectar.", icon: GitBranch },
  { id: "results", title: "Resultados en directo", description: "Consulta o introduce los marcadores de los partidos.", icon: Radio },
  { id: "followup", title: "Seguimiento del evento", description: "Fechas, partidos resueltos y torneos pendientes.", icon: ListChecks },
] as const;
export type Sa4LiveView = typeof sa4LiveViews[number]["id"];

export function Sa4EventAccess({ view, onOpen }: { view: string; onOpen: (view: Sa4LiveView) => void }) {
  return <nav aria-label="Accesos del evento en directo" className="grid grid-cols-2 gap-3 xl:grid-cols-4">
    {sa4LiveViews.map(({ id, title, description, icon: Icon }) => <button key={id} type="button" aria-label={title} aria-pressed={view === id} onClick={() => onOpen(id)} className="min-h-36 rounded-2xl border-2 border-slate-200 bg-white p-4 text-left transition hover:border-emerald-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 aria-pressed:border-emerald-700 aria-pressed:bg-emerald-50 sm:p-5">
      <Icon aria-hidden="true" className="text-emerald-800" size={24}/><span className="mt-3 block text-base font-extrabold text-slate-950">{title}</span><span className="mt-2 block text-sm leading-5 text-slate-600">{description}</span>
    </button>)}
  </nav>;
}

const dateLabel = (date: string) => new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "short", year: "numeric", timeZone: "Europe/Madrid" }).format(new Date(`${date}T12:00:00Z`));

export function Sa4EventFollowUp({ workspace, onOpen }: { workspace: EventWorkspace; onOpen: (country: string, view: "brackets" | "results") => void }) {
  const { activities, completed } = delegationStandings(workspace.delegations, workspace.steps);
  const started = activities.filter(activity => activity.configured && !activity.complete && activity.played > 0).length;
  return <section aria-label="Seguimiento de los torneos" className="space-y-5">
    <header className="card space-y-3 p-5 sm:p-7"><h3 className="text-2xl font-extrabold">Seguimiento de los torneos</h3><p className="text-sm leading-6 text-slate-600">Consulta qué falta en cada competición. Los partidos resueltos incluyen el desempate cuando corresponde. Los puntos generales se incorporan al completar todos los partidos del torneo.</p>
      <dl className="grid grid-cols-3 gap-3">{[["Completados", completed], ["En juego", started], ["Por comenzar", activities.length - completed - started]].map(([label, value]) => <div key={label} className="rounded-xl bg-emerald-50 p-3"><dt className="text-sm text-slate-600">{label}</dt><dd className="mt-1 text-2xl font-extrabold text-emerald-950">{value}</dd></div>)}</dl>
    </header>
    {!activities.length ? <p role="status" className="card p-6 text-sm text-slate-600">Todavía no hay delegaciones configuradas. El profesor debe asignar los equipos para mostrar los torneos.</p> : <div className="grid gap-4 lg:grid-cols-2">{tournamentCalendar(workspace).map(({ delegation, sport, week }) => {
      const activity = activities.find(item => item.organizer === delegation.country_code)!;
      return <article key={delegation.country_code} className="card min-w-0 space-y-4 p-5">
        <div className="flex items-start gap-3"><span aria-hidden="true" className="text-4xl">{countryFlag(delegation.country_code)}</span><div className="min-w-0"><h4 className="break-words text-lg font-extrabold">{shortSportName(sport.sport)}</h4><p className="text-sm text-slate-600">Organiza {delegation.country}</p></div></div>
        <p className="text-sm font-bold text-emerald-900"><time dateTime={week.start}>{dateLabel(week.start)}</time> – <time dateTime={week.end}>{dateLabel(week.end)}</time></p>
        <p className="rounded-xl bg-slate-50 p-3 text-sm font-bold">{!activity.configured ? "Cuadro pendiente de configurar" : activity.complete ? "Completado · Puntos incorporados" : activity.played ? "En juego · Clasificación provisional" : "Preparado · Sin partidos resueltos"}</p>
        {activity.configured && <><p className="text-sm text-slate-700"><strong>{activity.played}/{activity.total}</strong> partidos resueltos · {activity.total - activity.played} pendientes</p><progress aria-label={`Partidos resueltos de ${delegation.country}`} className="h-3 w-full accent-emerald-700" value={activity.played} max={activity.total}/></>}
        <div className="flex flex-wrap gap-2"><button type="button" onClick={() => onOpen(delegation.country_code, "brackets")} className="min-h-11 rounded-xl border border-emerald-600 px-4 py-2 text-sm font-bold text-emerald-900">Ver cuadro de {delegation.country}</button><button type="button" onClick={() => onOpen(delegation.country_code, "results")} className="min-h-11 rounded-xl bg-emerald-800 px-4 py-2 text-sm font-bold text-white">Resultados de {delegation.country}</button></div>
      </article>;
    })}</div>}
  </section>;
}
