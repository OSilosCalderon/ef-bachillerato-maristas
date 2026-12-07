"use server";
import { revalidatePath } from "next/cache";
import { firstYearSa2StudentContext } from "@/lib/first-year-sa2-server";
import { validateFirstYearSa2Sports, type FirstYearSa2Choice } from "@/lib/first-year-sa2";

export async function saveFirstYearSa2Sports(input: unknown): Promise<FirstYearSa2Choice> {
  const { supabase, student } = await firstYearSa2StudentContext();
  const codes = validateFirstYearSa2Sports(input);
  const { data, error } = await supabase.from("first_year_sa2_choices").upsert({ student_id: student.id, course_id: student.course_id, sport_codes: codes, updated_at: new Date().toISOString() }, { onConflict: "student_id" }).select("student_id,course_id,sport_codes,updated_at").single();
  if (error || !data || data.student_id !== student.id || data.course_id !== student.course_id || JSON.stringify(data.sport_codes) !== JSON.stringify(codes)) throw new Error("No se ha podido confirmar tu elección. Los deportes marcados se conservan en pantalla. Comprueba la conexión y vuelve a guardar.");
  revalidatePath("/alumno/sa2");
  revalidatePath("/profesor/sa2");
  return { sportCodes: codes, updatedAt: String(data.updated_at) };
}
