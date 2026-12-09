import Link from "next/link";
import { Eye } from "lucide-react";
import { loadFirstYearSa2TeacherChoices } from "@/lib/first-year-sa2-server";
import { firstYearSa2Sports } from "@/lib/first-year-sa2";
import type { TeacherStudent } from "@/lib/teacher-activity";

export async function FirstYearSa2TeacherOverview({ students }: { students: TeacherStudent[] }) {
  const choices = await loadFirstYearSa2TeacherChoices();
  const rows = students.map(student => ({ student, choice: choices.find(choice => choice.studentId === student.id && choice.courseId === student.courseId) }));
  return <section className="card space-y-5 border-emerald-200 p-5 sm:p-6" aria-label="Nuevo recorrido de deportes de SA2">
    <div className="flex flex-wrap items-start justify-between gap-5"><div><p className="text-xs font-bold uppercase tracking-widest text-emerald-800">SA2 · Estructura en preparación</p><h2 className="mt-2 text-xl font-black">Deporte, pretest, entrenamiento y evolución</h2><p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">Introducción con el documental «El juego», elección de uno o dos deportes, pretest de conocimientos y fundamentos técnicos, programa, sesión práctica, postest y comparativas. Las pruebas y las consignas se concretarán después.</p></div><Link href="/profesor/sa2/estructura" className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#1e6b4f] px-5 py-3 text-sm font-bold text-white"><Eye size={18} aria-hidden="true"/>Revisar recorrido del alumnado</Link></div>
    <details className="rounded-xl border border-slate-200"><summary className="min-h-11 cursor-pointer p-4 text-sm font-bold">Elección de deportes · {rows.filter(row => row.choice).length}/{rows.length} alumnos/as</summary><p className="px-4 pb-4 text-sm text-slate-600">Las elecciones reales aparecerán aquí cuando la SA2 esté activada y el alumnado las guarde.</p>{rows.length ? <div className="max-h-96 overflow-auto" tabIndex={0} role="region" aria-label="Elecciones de deportes del alumnado"><table className="w-full text-left text-sm"><thead className="sticky top-0 bg-slate-50"><tr><th scope="col" className="p-3">Alumno/a</th><th scope="col" className="p-3">Grupo</th><th scope="col" className="p-3">Deportes elegidos</th></tr></thead><tbody>{rows.map(({ student, choice }) => <tr key={student.id} className="border-t border-slate-100"><th scope="row" className="p-3 font-semibold">{student.name}</th><td className="p-3">{student.group}</td><td className="p-3">{choice ? firstYearSa2Sports.filter(sport => choice.sportCodes.includes(sport.code)).map(sport => sport.name).join(" · ") : "Sin elección guardada"}</td></tr>)}</tbody></table></div> : <p className="p-4 text-sm text-slate-600">No hay alumnado activo de 1º.</p>}</details>
  </section>;
}
