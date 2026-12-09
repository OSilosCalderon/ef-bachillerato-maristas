import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth/guards";
import { createClient } from "@/lib/supabase/server";
import { DashboardHeader } from "@/components/dashboard-header";
import { Sa4TeacherNav } from "@/components/sa4-teacher-nav";
import { Sa4EventWorkspace } from "@/components/sa4-event-workspace";

export default async function Page({ params }: { params: Promise<{ situation: string }> }) {
  await requireRole("teacher");
  if ((await params).situation !== "sa4") notFound();
  const { data: courses, error } = await (await createClient()).from("courses").select("id").eq("bachillerato_year", 2).eq("is_active", true);
  if (error) throw new Error("No se han podido cargar los cursos de 2.º de Bachillerato.");
  return <><DashboardHeader eyebrow="Profesorado · 2º · SA4" title="Evento en directo" description="Accede a las clasificaciones, proyecta los cuadros y registra los resultados de todos los torneos."/><div className="mx-auto max-w-7xl space-y-6 p-5 sm:p-8"><Sa4TeacherNav/>{courses?.length ? courses.map(course => <Sa4EventWorkspace key={course.id} courseId={course.id} eventOnly/>) : <p role="status" className="card p-6">No hay un curso activo de 2º. Revisa la configuración del curso para abrir el evento.</p>}</div></>;
}
