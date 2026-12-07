import "server-only";
import { requireRole } from "@/lib/auth/guards";
import { createClient } from "@/lib/supabase/server";
import { validateFirstYearSa2Sports, type FirstYearSa2Choice } from "@/lib/first-year-sa2";

export async function firstYearSa2StudentContext() {
  const profile = await requireRole("student");
  const supabase = await createClient();
  const { data: student, error } = await supabase.from("students").select("id,course_id").eq("profile_id", profile.id).eq("active", true).single();
  if (error || !student) throw new Error("No se ha podido encontrar tu matrícula activa. Vuelve al inicio e inténtalo de nuevo.");
  const { data: course, error: courseError } = await supabase.from("courses").select("id").eq("id", student.course_id).eq("bachillerato_year", 1).eq("is_active", true).maybeSingle();
  if (courseError || !course) throw new Error("Este recorrido corresponde al curso activo de 1º. Vuelve al inicio de tu curso.");
  const { data: situation, error: situationError } = await supabase.from("learning_situations").select("id").eq("course_id", course.id).eq("code", "SA2").eq("published", true).maybeSingle();
  if (situationError || !situation) throw new Error("La SA2 todavía está en preparación. Vuelve al inicio; tu elección guardada se conserva.");
  return { supabase, student };
}

export async function loadFirstYearSa2Choice(): Promise<FirstYearSa2Choice | null> {
  const { supabase, student } = await firstYearSa2StudentContext();
  const { data, error } = await supabase.from("first_year_sa2_choices").select("sport_codes,updated_at").eq("student_id", student.id).eq("course_id", student.course_id).maybeSingle();
  if (error) throw new Error("No se ha podido cargar tu elección. Reintenta la carga antes de elegir de nuevo.");
  return data ? { sportCodes: validateFirstYearSa2Sports(data.sport_codes), updatedAt: String(data.updated_at) } : null;
}

export async function loadFirstYearSa2TeacherChoices() {
  await requireRole("teacher");
  const supabase = await createClient();
  const { data: courses, error } = await supabase.from("courses").select("id").eq("bachillerato_year", 1).eq("is_active", true);
  if (error) throw new Error("No se han podido cargar los cursos de 1º. Reintenta la carga.");
  if (!courses?.length) return [];
  const choices: { studentId: string; courseId: string; sportCodes: FirstYearSa2Choice["sportCodes"] }[] = [];
  for (let start = 0; ; start += 1000) {
    const result = await supabase.from("first_year_sa2_choices").select("student_id,course_id,sport_codes").in("course_id", courses.map(course => course.id)).order("student_id").range(start, start + 999);
    if (result.error) throw new Error("No se han podido cargar las elecciones de deportes. Reintenta; las elecciones guardadas se conservan.");
    choices.push(...(result.data ?? []).map(row => ({ studentId: String(row.student_id), courseId: String(row.course_id), sportCodes: validateFirstYearSa2Sports(row.sport_codes) })));
    if ((result.data?.length ?? 0) < 1000) return choices;
  }
}
