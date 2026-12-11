"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { publishFirstYearBlocks } from "@/app/profesor/1bach/notas/actions";
import { TeacherGradeGrid, type GradeGridDrafts } from "@/components/teacher-grade-grid";
import { firstYearFinalGrades, firstYearFinalItems, type FirstYearNotebookData } from "@/lib/first-year-evaluation";
import { formatGrade, formatPublication, indexAssessmentGrades, type PublishedAssessmentGrade } from "@/lib/gradebook";

type View = "seguimiento" | "cuaderno" | "finales";
const views = [{ id: "seguimiento", label: "Entregas y pendientes" }, { id: "cuaderno", label: "Cuaderno de notas" }, { id: "finales", label: "Notas finales · 1.º trimestre" }] as const;
const count = (value: { done: number; total: number }) => value.total ? `${value.done}/${value.total}` : "Sin instrumentos";
const mark = (value: number | null) => value === null ? "Pendiente" : `${formatGrade(value)}/10`;
const searchText = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("es");
const control = "mt-2 min-h-11 w-full rounded-xl border border-slate-300 bg-white p-3 font-normal";
const button = "min-h-11 rounded-xl border border-emerald-500 px-4 py-2 text-sm font-bold text-[#164c3a] disabled:opacity-50";
const th = "border-b border-slate-200 bg-slate-50 p-3 text-left align-top font-bold";
const td = "border-b border-slate-100 p-3 align-top";

export function FirstYearNotebook({ data, initialView = "seguimiento" }: { data: FirstYearNotebookData; initialView?: View }) {
  const router = useRouter();
  const [view, setView] = useState<View>(initialView);
  const [group, setGroup] = useState("");
  const [search, setSearch] = useState("");
  const [drafts, setDrafts] = useState<GradeGridDrafts>({});
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState("");
  const inFlight = useRef(false);
  const [saved, setSaved] = useState<{ source: FirstYearNotebookData; grades: PublishedAssessmentGrade[] }>({ source: data, grades: [] });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [refreshing, startRefresh] = useTransition();
  const busy = saving || Boolean(publishing) || refreshing;
  const groups = [...new Set(data.students.map(student => student.group))].sort((a, b) => a.localeCompare(b, "es"));
  const students = data.students.filter(student => (!group || student.group === group) && searchText(student.name).includes(searchText(search.trim())));
  const grades = indexAssessmentGrades([...data.grades, ...(saved.source === data ? saved.grades : [])]);
  const items = data.items.filter(item => item.sa_code === "SA1");
  const instrumentItems = items.filter(item => !firstYearFinalItems.some(block => block.key === item.item_key)).map(item => item.item_key === "session-follow-up" ? { ...item, title: "Seguimiento del plan personal" } : item);
  const rows = students.map(student => ({ student, work: data.work[student.id], blocks: firstYearFinalGrades(student, items, grades, data.work[student.id]) }));

  useEffect(() => {
    if (!Object.keys(drafts).length) return;
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ""; };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [drafts]);

  function protectNavigation(event: { preventDefault: () => void }) {
    if (busy || (Object.keys(drafts).length > 0 && !window.confirm("Hay notas pendientes de publicar. ¿Salir y descartarlas?"))) event.preventDefault();
  }
  function record(grades: PublishedAssessmentGrade[]) { setSaved(current => ({ source: data, grades: [...indexAssessmentGrades([...(current.source === data ? current.grades : []), ...grades]).values()] })); }
  async function publish(studentId: string) {
    if (inFlight.current) return;
    inFlight.current = true; setPublishing(studentId); setError(""); setMessage("");
    try {
      const result = await publishFirstYearBlocks(studentId);
      record(result.grades);
      if (result.error) setError(`${result.error} Las notas confirmadas se conservan; puedes volver a publicar las tres notas.`);
      else setMessage(`Las tres notas del primer trimestre de ${students.find(student => student.id === studentId)?.name ?? "este alumno"} están publicadas. El alumno puede verlas en Mis calificaciones.`);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "No se ha podido confirmar la publicación. Reintenta; las notas anteriores se conservan."); }
    finally { inFlight.current = false; setPublishing(""); }
  }

  return <div className="space-y-5">
    <header className="card space-y-4 p-5 sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-4"><div><p className="text-sm font-bold text-[#164c3a]">Profesorado · 1º Bachillerato · SA1</p><h1 className="mt-2 text-2xl font-extrabold">Cuaderno de evaluación · 1.º trimestre</h1><p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">Revisa las entregas, califica los instrumentos y consulta las tres notas de cada alumno. Cierre previsto: jueves 10 de diciembre de 2026.</p></div><button type="button" className={button} disabled={busy} onClick={() => startRefresh(() => router.refresh())}>{refreshing ? "Actualizando…" : "Actualizar cuaderno"}</button></div>
      <nav aria-label="Vistas del cuaderno de 1º" className="flex flex-wrap gap-2">{views.map(option => <button key={option.id} type="button" aria-pressed={view === option.id} disabled={busy} onClick={() => setView(option.id)} className="min-h-11 rounded-xl border border-slate-300 px-4 py-2 text-sm font-bold text-slate-700 aria-pressed:border-emerald-700 aria-pressed:bg-emerald-50 aria-pressed:text-emerald-900">{option.label}</button>)}</nav>
      <div className="grid gap-4 sm:grid-cols-2"><label className="text-sm font-bold">Grupo<select className={control} value={group} disabled={busy} onChange={event => setGroup(event.target.value)}><option value="">Todos los grupos de 1º</option>{groups.map(value => <option key={value}>{value}</option>)}</select></label><label className="text-sm font-bold">Buscar alumno/a<input type="search" className={control} value={search} disabled={busy} onChange={event => setSearch(event.target.value)} placeholder="Nombre o apellidos"/></label></div>
      <p role="status" className="text-sm text-slate-600">{students.length} de {data.students.length} alumnos/as · Datos consultados el {formatPublication(data.loadedAt)}.</p>
      <div className="flex flex-wrap gap-3"><Link onClick={protectNavigation} className={button} href="/profesor/calificar-sesiones?curso=1&vista=cuaderno">Calificar las 8 sesiones del plan</Link><Link onClick={protectNavigation} className={button} href="/profesor/calificaciones?curso=1&sa=SA1">Publicar por alumno y añadir comentarios</Link></div>
      {Object.keys(drafts).length > 0 && <p role="status" className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">Hay notas pendientes de publicar en el cuaderno. Se conservan al cambiar de pestaña o filtrar. Publícalas para que entren en las medias.</p>}
    </header>
    {message && <p role="status" className="rounded-xl bg-emerald-50 p-4 text-sm font-semibold text-emerald-900">{message}</p>}
    {error && <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm font-semibold text-red-800">{error}</p>}
    {view === "cuaderno" && <><p className="card p-4 text-sm leading-6 text-slate-600">Introduce notas de 0 a 10, con una décima. La casilla vacía queda pendiente; un 0 solo se publica si lo introduces. Cuestionarios valora su realización, no las respuestas GOES/BPNES. La nota que publiques en «Seguimiento del plan personal» aporta el 50 % del bloque actitudinal. El otro 50 % procede de la media de tus calificaciones de las sesiones del plan.</p><TeacherGradeGrid students={students} items={instrumentItems} grades={grades} situation="SA1" drafts={drafts} setDrafts={setDrafts} saving={saving} setSaving={setSaving} onPublished={record}/></>}
    {view === "seguimiento" && <section className="card min-w-0 overflow-hidden" aria-label="Entregas del primer trimestre">
      <p className="p-4 text-sm leading-6 text-slate-600">Fracciones = registros sobre lo solicitado. Septiembre y diciembre son periodos del test, aunque la fecha de guardado sea posterior. Abre las entregas para valorar su contenido. La media de autoevaluación usa la mejor nota registrada por bloque; las notas psicológicas nunca se usan como rendimiento.</p>
      {rows.length ? <div tabIndex={0} role="region" aria-label="Tabla de entregas de 1º" className="max-h-[70vh] overflow-auto"><table className="w-full min-w-[75rem] border-separate border-spacing-0 text-left text-sm"><thead className="sticky top-0 z-20"><tr>{["Alumno/a", "Test físicos", "Teoría", "Plan personal", "Sesiones del plan", "GOES y BPNES", "Reflexión y futuro"].map((label, index) => <th key={label} scope="col" className={`${th} ${index === 0 ? "sticky left-0 z-10 w-48 border-r" : ""}`}>{label}</th>)}</tr></thead><tbody>{rows.map(({ student, work }) => <tr key={student.id} className="bg-white even:bg-slate-50">
        <th scope="row" className={`${td} sticky left-0 z-10 border-r bg-white`}><strong className="block max-w-44 break-words">{student.name}</strong><span className="block font-normal text-slate-600">{student.group}</span><Link onClick={protectNavigation} prefetch={false} href={`/profesor/1bach/notas/${student.id}/trabajo`} className="mt-2 block min-h-10 py-2 text-[#164c3a] underline">Ver entregas</Link><Link onClick={protectNavigation} prefetch={false} href={`/profesor/1bach/notas/${student.id}`} className="block min-h-10 py-2 text-[#164c3a] underline">Ver y modificar notas</Link></th>
        <td className={td}><p>Septiembre: <strong>{count(work.physical.initial)}</strong></p><p>Diciembre: <strong>{count(work.physical.final)}</strong></p></td>
        <td className={td}><p>Lecturas: <strong>{count(work.readings)}</strong></p><p>Autoevaluaciones: <strong>{count(work.quizzes)}</strong></p><p>Media: <strong>{mark(work.quizzes.mean)}</strong></p></td>
        <td className={td}><strong>{({ pending: "Pendiente", draft: "Borrador", active: "En marcha", completed: "Finalizado" } as Record<string, string>)[work.plan] ?? work.plan}</strong><p>{work.planTasks} tareas guardadas</p>{work.plan !== "pending" && <a className="mt-2 inline-block min-h-11 py-2 font-bold text-[#164c3a] underline" target="_blank" rel="noreferrer" href={`/profesor/1bach/notas/${student.id}/plan.pdf`}>Abrir plan PDF</a>}</td>
        <td className={td}><p>Alumno: <strong>{work.sessions.points}/{work.sessions.total} sesiones</strong></p><p>Con reflexión: <strong>{work.sessions.reflections}/{work.sessions.total}</strong></p><p>Profesor: <strong>{work.sessions.graded + work.sessions.absences}/{work.sessions.total} valoradas</strong></p><p>Media: <strong>{mark(work.sessions.mean)}</strong></p>{work.sessions.absences > 0 && <p>{work.sessions.absences} ausencias excluidas</p>}<Link onClick={protectNavigation} className="mt-2 inline-block min-h-11 py-2 text-[#164c3a] underline" href={`/profesor/calificar-sesiones?curso=1&alumno=${student.id}`}>Valorar sesiones</Link></td>
        <td className={td}>{work.questionnaires.map(questionnaire => <p key={questionnaire.code} className="mb-2"><strong>{questionnaire.code}</strong><span className="block">Inicial: {questionnaire.initial ? "Entregado" : "Pendiente"}</span><span className="block">Final: {questionnaire.final ? "Entregado" : "Pendiente"}</span></p>)}</td>
        <td className={td}><strong>{({ completed: "Entregada", in_progress: "Borrador", pending: "Pendiente", untracked: "Sin seguimiento" })[work.finalReflection]}</strong></td>
      </tr>)}</tbody></table></div> : <p className="p-6">{data.students.length ? "No hay alumnado que coincida con los filtros." : "No hay alumnado activo de 1º."}</p>}
    </section>}
    {view === "finales" && <section className="card min-w-0 overflow-hidden" aria-label="Notas finales de 1º">
      <header className="space-y-2 border-b p-5"><h2 className="text-xl font-extrabold">Tres notas · Primer trimestre</h2><p className="text-sm leading-6 text-slate-600">Todos los componentes de cada bloque tienen el mismo peso. Abre cada nota para ver el cálculo. Una media queda pendiente hasta completar sus notas. Actitudinal = 50 % de tu nota de seguimiento del plan personal + 50 % de la media de tus calificaciones de las sesiones del plan. Se utilizan las sesiones con nota, aunque aún no estén valoradas las ocho; las ausencias y las sesiones sin calificar se excluyen de esa media.</p><p className="text-sm leading-6 text-slate-600">La vista previa se recalcula con las notas guardadas. «Publicar tres notas» comparte los bloques con el alumno, redondeados a una décima. Si modificas un instrumento después, revisa y vuelve a publicar. No se calcula una nota global entre los tres bloques.</p></header>
      {rows.length ? <div role="region" aria-label="Tabla de tres bloques del primer trimestre" tabIndex={0} className="max-h-[70vh] overflow-auto"><table className="w-full min-w-[60rem] border-separate border-spacing-0 text-sm"><thead className="sticky top-0 z-20"><tr><th scope="col" className={`${th} sticky left-0 z-10 w-48 border-r`}>Alumno/a</th>{firstYearFinalItems.map(block => <th key={block.key} scope="col" className={th}>{block.title}<span className="mt-1 block max-w-64 text-xs font-normal">{block.description}</span></th>)}<th scope="col" className={th}>Publicación</th></tr></thead><tbody>{rows.map(({ student, blocks }) => {
        const ready = blocks.every(block => block.score !== null && block.itemId);
        const unchanged = ready && blocks.every(block => block.published === Math.round(block.score! * 10) / 10);
        return <tr key={student.id} className="bg-white even:bg-slate-50"><th scope="row" className={`${td} sticky left-0 z-10 border-r bg-white`}><strong className="block max-w-44 break-words">{student.name}</strong><span className="block font-normal text-slate-600">{student.group}</span></th>{blocks.map(block => <td className={td} key={block.key}><details><summary className="min-h-11 cursor-pointer py-2 font-extrabold text-[#164c3a]">{mark(block.score)}</summary><dl className="space-y-3 pb-3">{block.marks.map(part => <div key={part.label}><dt className="text-xs text-slate-600">{part.label}</dt><dd className="font-bold">{mark(part.score)}</dd></div>)}</dl></details><p className="text-xs text-slate-600">Publicada: {mark(block.published)}</p></td>)}<td className={td}><button type="button" className={button} disabled={busy || !ready || unchanged || Object.keys(drafts).length > 0} onClick={() => void publish(student.id)}>{publishing === student.id ? "Publicando…" : unchanged ? "Tres notas publicadas" : "Publicar tres notas"}</button>{!ready && <p className="mt-2 text-xs text-amber-900">Abre las notas pendientes para ver qué falta. En Actitudinal necesitas tu nota de seguimiento y al menos una sesión con nota.</p>}{ready && !unchanged && <p className="mt-2 text-xs text-amber-900">Pendientes de publicar o actualizar.</p>}</td></tr>;
      })}</tbody></table></div> : <p className="p-6">No hay alumnado que coincida con los filtros.</p>}
    </section>}
  </div>;
}
