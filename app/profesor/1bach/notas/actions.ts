"use server";
import { loadFirstYearNotebook } from "@/lib/gradebook-server";
import { firstYearFinalGrades } from "@/lib/first-year-evaluation";
import { indexAssessmentGrades } from "@/lib/gradebook";
import { publishAssessmentScores } from "@/app/profesor/calificaciones/actions";

export async function publishFirstYearBlocks(studentId: string) {
  // Reload and calculate on the server: the browser cannot supply a block score or another course.
  const data = await loadFirstYearNotebook();
  const student = data.students.find(row => row.id === studentId);
  if (!student || !data.work[student.id]) throw new Error("No se ha encontrado el alumno activo de 1º.");
  const blocks = firstYearFinalGrades(student, data.items, indexAssessmentGrades(data.grades), data.work[student.id]);
  if (blocks.some(block => block.score === null || !block.itemId)) throw new Error("Faltan notas de los instrumentos o la media de sesiones del plan. Revisa el desglose de cada bloque y completa sus notas antes de publicar las tres notas.");
  return publishAssessmentScores(blocks.map(block => ({ studentId, itemId: block.itemId!, score: Math.round(block.score! * 10) / 10 })));
}
