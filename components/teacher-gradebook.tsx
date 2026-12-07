"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { addAssessmentGradeItem, publishAssessmentGrade } from "@/app/profesor/calificaciones/actions";
import { TeacherFinalGradeTable } from "@/components/teacher-final-grade-table";
import { TeacherGradeGrid, type GradeGridDrafts } from "@/components/teacher-grade-grid";
import { formatGrade, formatPublication, gradesForStudent, indexAssessmentGrades, type AssessmentGradeItem, type GradebookData, type PublishedAssessmentGrade } from "@/lib/gradebook";
import { parseTeacherSessionScore } from "@/lib/teacher-session-grading";

export function GradePublicationForm({item,studentId,grade,onPublished,embedded=false,onCancel}:{item:AssessmentGradeItem;studentId:string;grade:PublishedAssessmentGrade|null;onPublished:(grade:PublishedAssessmentGrade)=>void;embedded?:boolean;onCancel?:()=>void}) {
  const [scoreDraft,setScore]=useState<string | null>(null);
  const [commentDraft,setComment]=useState<string | null>(null);
  const score=scoreDraft ?? (grade ? String(grade.score).replace(".",",") : "");
  const comment=commentDraft ?? grade?.comment ?? "";
  const [saving,setSaving]=useState(false);
  const [message,setMessage]=useState("");
  const [error,setError]=useState("");
  async function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();setMessage("");setError("");
    const number=parseTeacherSessionScore(score);
    if(number===null){setError("Introduce una nota entre 0 y 10. Puedes usar décimas, por ejemplo 8,5.");return;}
    setSaving(true);
    try {const result=await publishAssessmentGrade({studentId,itemId:item.id,score:number,comment});onPublished(result);setScore(null);setComment(null);setMessage("Calificación publicada. El alumno ya puede consultarla en Mis calificaciones.");}
    catch(cause){setError(cause instanceof Error?cause.message:"No se ha podido publicar la calificación.");}
    finally{setSaving(false);}
  }
  return <article className={embedded ? "min-w-0" : "card min-w-0 p-5 sm:p-6"}>
    {!embedded && <header className="flex flex-wrap items-start justify-between gap-2"><div><p className="text-xs font-bold text-[#1e6b4f]">{item.sa_code}</p><h3 className="mt-1 text-lg font-extrabold">{item.title}</h3></div><span className={`rounded-full px-3 py-1 text-xs font-bold ${grade?"bg-emerald-100 text-emerald-800":"bg-slate-100 text-slate-600"}`}>{grade?`Publicada · ${formatGrade(grade.score)}/10`:"Sin publicar"}</span></header>}
    {!embedded && grade && <p className="mt-2 text-xs text-slate-500">Última publicación: {formatPublication(grade.published_at)}</p>}
    <form aria-label={`Publicar ${item.title}`} onSubmit={(event)=>void submit(event)} className="mt-4">
      <fieldset disabled={saving} className="grid gap-3 sm:grid-cols-[8rem_1fr]">
        <label className="text-sm font-bold">Nota · 0–10<input type="text" inputMode="decimal" required maxLength={4} value={score} onChange={(event)=>{setScore(event.target.value);setError("");setMessage("");}} placeholder="Ej.: 8,5" className="mt-2 w-full rounded-xl border bg-white p-3 font-normal"/></label>
        <label className="text-sm font-bold">Comentario del profesor · opcional<textarea rows={3} maxLength={500} value={comment} onChange={(event)=>{setComment(event.target.value);setMessage("");}} placeholder="Orientación, puntos fuertes o aspectos que mejorar" className="mt-2 w-full rounded-xl border bg-white p-3 font-normal"/><span className="mt-1 block text-right text-xs font-normal text-slate-500">{comment.length}/500</span></label>
        <button type="submit" className="justify-self-start rounded-xl bg-[#1e6b4f] px-4 py-3 text-sm font-bold text-white disabled:opacity-50">{saving?"Publicando…":grade?"Actualizar publicación":"Publicar calificación"}</button>
        {onCancel && <button type="button" onClick={onCancel} className="justify-self-start rounded-xl border px-4 py-3 text-sm font-bold">Cancelar edición</button>}
      </fieldset>
      <p className="mt-3 text-xs text-slate-500">La nota y el comentario serán visibles para este alumno al publicar.</p>
      {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
      {message && <p role="status" className="mt-3 text-sm text-emerald-800">{message}</p>}
    </form>
  </article>;
}

const gradebookViews = [
  { id: "alumno", label: "Por alumno" },
  { id: "cuaderno", label: "Cuaderno de notas" },
  { id: "finales", label: "Notas finales · 1.º trimestre" },
] as const;

export function TeacherGradebook({ data, year, initialStudentId, initialSituation, initialView = "alumno" }: {
  data: GradebookData;
  year: 1 | 2;
  initialStudentId?: string;
  initialSituation?: string;
  initialView?: typeof gradebookViews[number]["id"];
}) {
  const router=useRouter();
  const [view, setView] = useState(initialView);
  const grid = view === "cuaderno";
  const individual = view === "alumno";
  const [gridSituation,setGridSituation]=useState("");
  const [drafts,setDrafts]=useState<GradeGridDrafts>({});
  const [gridSaving,setGridSaving]=useState(false);
  const [studentId,setStudentId]=useState(initialStudentId ?? "");
  const [group,setGroup]=useState("");
  const [sa,setSa]=useState(initialSituation && data.situations.some((entry)=>entry.code===initialSituation)?initialSituation:"SA1");
  const [addedItems,setAddedItems]=useState<AssessmentGradeItem[]>([]);
  const [savedGrades,setSavedGrades]=useState<PublishedAssessmentGrade[]>([]);
  const [newTitle,setNewTitle]=useState("");
  const [adding,setAdding]=useState(false);
  const [itemError,setItemError]=useState("");
  const groups=[...new Set(data.students.map((student)=>student.group))].sort();
  const students=data.students.filter((student)=>!group || student.group===group);
  const student=students.find((entry)=>entry.id===studentId) ?? students[0];
  const situations=data.situations.filter((entry)=>entry.courseId===student?.courseId);
  const gridSituations = [...new Map(data.situations.map((entry) => [entry.code, entry])).values()];
  const items=[...data.items, ...addedItems.filter((item) => !data.items.some((entry) => entry.id === item.id))];
  const grades = indexAssessmentGrades([...data.grades, ...savedGrades]);
  const entries=student?gradesForStudent(items,[...grades.values()],student.id,student.courseId).filter((entry)=>entry.item.sa_code===sa):[];
  const published=entries.filter((entry)=>entry.grade).length;

  function chooseCourse(next: string) {
    if (Object.keys(drafts).length && !window.confirm("¿Cambiar de curso y descartar las notas pendientes de publicar?")) return;
    router.push(`/profesor/calificaciones?curso=${next}${individual ? "" : "&vista=cuaderno"}`);
  }

  function recordPublications(values: PublishedAssessmentGrade[]) {
    setSavedGrades((current) => [...indexAssessmentGrades([...current, ...values]).values()]);
  }
  async function addItem(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();if(!student)return;setAdding(true);setItemError("");
    try{const item=await addAssessmentGradeItem({courseId:student.courseId,saCode:sa,title:newTitle});setAddedItems((current)=>[...current,item]);setNewTitle("");}
    catch(cause){setItemError(cause instanceof Error?cause.message:"No se ha podido añadir el instrumento.");}
    finally{setAdding(false);}
  }
  return <div className="space-y-5">
    <section className="card p-5 sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div><h1 className="text-2xl font-extrabold">Publicar calificaciones</h1><p className="mt-2 text-sm text-slate-600">Valora los instrumentos de cada situación y comparte con cada alumno su nota y tu comentario.</p></div>
        <button type="button" onClick={() => router.refresh()} disabled={gridSaving} className="rounded-xl border px-4 py-2 text-sm font-bold disabled:opacity-50">Actualizar calificaciones</button>
      </div>
      {year === 1 && <Link href="/profesor/1bach/notas" className="mt-4 inline-block min-h-11 rounded-xl border border-emerald-600 px-4 py-3 text-sm font-bold text-[#164c3a]">Notas de todos · 1º y bloques del primer trimestre</Link>}
      <div role="group" aria-label="Vista de calificaciones" className="mt-5 inline-flex flex-wrap gap-1 rounded-xl bg-slate-100 p-1">
        {gradebookViews.filter(({ id }) => year === 2 || id !== "finales").map(({ id, label }) => <button
          key={id} type="button" aria-pressed={view === id} disabled={gridSaving} onClick={() => setView(id)}
          className="min-h-10 rounded-lg px-4 py-2 text-sm font-bold text-slate-700 aria-pressed:bg-white aria-pressed:text-[#164c3a] aria-pressed:shadow-sm">{label}</button>)}
      </div>
      <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        <label className="text-sm font-bold">Curso<select value={year} disabled={gridSaving} onChange={(event) => chooseCourse(event.target.value)} className="mt-2 w-full rounded-xl border bg-white p-3"><option value="1">1º Bachillerato</option><option value="2">2º Bachillerato</option></select></label>
        <label className="text-sm font-bold">Grupo<select value={group} disabled={gridSaving} onChange={(event)=>{setGroup(event.target.value);setStudentId("");}} className="mt-2 w-full rounded-xl border bg-white p-3"><option value="">Todos los grupos</option>{groups.map((value)=><option key={value}>{value}</option>)}</select></label>
        {grid && <label className="text-sm font-bold">Situación de aprendizaje
          <select value={gridSituation} disabled={gridSaving} onChange={(event) => setGridSituation(event.target.value)} className="mt-2 w-full rounded-xl border bg-white p-3">
            <option value="">Todas las situaciones</option>
            {gridSituations.map((entry) => <option key={entry.code} value={entry.code}>{entry.code} · {entry.title}</option>)}
          </select>
        </label>}
        {individual && <>
          <label className="text-sm font-bold">Alumno para calificar<select value={student?.id ?? ""} onChange={(event)=>setStudentId(event.target.value)} className="mt-2 w-full rounded-xl border border-emerald-600 bg-emerald-50 p-3">{students.map((entry)=><option key={entry.id} value={entry.id}>{entry.name}</option>)}</select></label>
          <label className="text-sm font-bold">Situación de aprendizaje<select value={sa} onChange={(event)=>{setSa(event.target.value);setItemError("");}} className="mt-2 w-full rounded-xl border bg-white p-3">{situations.map((entry)=><option key={`${entry.courseId}-${entry.code}`} value={entry.code}>{entry.code} · {entry.title}</option>)}</select></label>
        </>}
      </div>
      {individual && student && <p className="mt-4 text-sm font-semibold text-[#164c3a]">{student.name} · {sa} · {published}/{entries.length} calificaciones publicadas</p>}
      {individual && ((year===2 && sa==="SA2") || (year===1 && sa==="SA1")) && <Link href={`/profesor/calificar-sesiones?curso=${year}${student?`&alumno=${student.id}`:""}`} className="mt-4 inline-block rounded-xl border border-emerald-600 px-4 py-2 text-sm font-bold text-[#164c3a]">Abrir calificaciones de cada sesión</Link>}
    </section>
    {grid && <TeacherGradeGrid students={students} items={items} grades={grades} situation={gridSituation}
      drafts={drafts} setDrafts={setDrafts} saving={gridSaving} setSaving={setGridSaving} onPublished={recordPublications}/>}
    {year === 2 && view === "finales" && <TeacherFinalGradeTable students={students} items={items} grades={grades}/>}
    <div hidden={!individual} className="space-y-5">
      <section aria-label="Instrumentos para calificar" className="grid gap-4 xl:grid-cols-2">{student && entries.map(({item,grade})=><GradePublicationForm key={`${student.id}-${item.id}`} item={item} studentId={student.id} grade={grade} onPublished={(value)=>recordPublications([value])}/>)}</section>
      {student && !entries.length && <p className="card p-5 text-sm text-slate-600">Todavía no hay instrumentos de calificación configurados en esta situación. Puedes añadirlos a continuación.</p>}
      {student && <details className="card p-5"><summary className="cursor-pointer font-bold">Añadir instrumento de evaluación a {sa}</summary><form onSubmit={(event)=>void addItem(event)} className="mt-4 flex flex-wrap items-end gap-3"><label className="min-w-0 flex-1 text-sm font-bold">Nombre del instrumento<input required maxLength={120} value={newTitle} onChange={(event)=>setNewTitle(event.target.value)} className="mt-2 w-full rounded-xl border p-3 font-normal" placeholder="Nombre del trabajo o prueba"/></label><button type="submit" disabled={adding} className="rounded-xl bg-[#1e6b4f] px-4 py-3 text-sm font-bold text-white disabled:opacity-50">{adding?"Añadiendo…":"Añadir instrumento"}</button></form><p className="mt-2 text-xs text-slate-500">El instrumento estará disponible para todo el alumnado de este curso y situación.</p>{itemError && <p role="alert" className="mt-2 text-sm text-red-700">{itemError}</p>}</details>}
    </div>
  </div>;
}

