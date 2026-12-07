import { assessmentGradeKey, type AssessmentGradeItem, type GradebookStudent, type PublishedAssessmentGrade } from "./gradebook";
import { mean, type TeacherActivityData } from "./teacher-activity";
import { studentCompletion, type CompletionState } from "./teacher-completion";
import { sessionAssessmentSummary, type SessionAssessmentSummary } from "./teacher-assessment-summary";
import { isPlanSessionLog } from "./teacher-session-grading";

type Count = { done: number; total: number };
export type FirstYearWork = {
  physical: { initial: Count; final: Count };
  questionnaires: { code: string; initial: boolean; final: boolean }[];
  readings: Count; quizzes: Count & { mean: number | null };
  plan: string; planTasks: number; finalReflection: CompletionState;
  sessions: SessionAssessmentSummary & { reflections: number };
};
export type FirstYearNotebookData = {
  students: GradebookStudent[]; items: AssessmentGradeItem[]; grades: PublishedAssessmentGrade[];
  work: Record<string, FirstYearWork>; loadedAt: string;
};
export const firstYearFinalItems = [
  { key: "term1-theory", title: "Teoría", description: "25 % cuestionarios · 25 % teoría · 25 % plan · 25 % reflexión final" },
  { key: "term1-physical", title: "Trabajo físico", description: "50 % test de septiembre · 50 % test de diciembre" },
  { key: "term1-attitude", title: "Actitudinal", description: "50 % media docente de sesiones · 50 % reflexión diaria" },
] as const;

export function summarizeFirstYearWork(data: TeacherActivityData, studentId: string): FirstYearWork {
  const items = studentCompletion(data, studentId, "SA1").filter(item => item.requested && item.state !== "untracked");
  const count = (rows: typeof items): Count => ({ done: rows.filter(row => row.state === "completed").length, total: rows.length });
  const physical = items.filter(item => item.category === "physical");
  const quizzes = items.filter(item => item.category === "quizzes");
  const scores = quizzes.flatMap(item => {
    const values = item.records.map(row => row.score).filter((value): value is number => value !== null && Number.isFinite(value) && value >= 0 && value <= 100);
    return values.length ? [Math.max(...values) / 10] : [];
  });
  const plan = items.find(item => item.key === "SA1:plan")?.records[0];
  const logs = new Map<number, typeof data.activities[number]>();
  for (const row of data.activities.filter(row => row.studentId === studentId && isPlanSessionLog(row, 1))) {
    const number = Number(row.details.session_number);
    if (!logs.has(number) || row.date > logs.get(number)!.date) logs.set(number, row);
  }
  const questionnaireDone = (code: string, phase: string) => items.some(item => item.category === "questionnaires" && item.phase === phase && item.state === "completed" &&
    data.expectedInstruments?.some(expected => expected.key === item.key && expected.instrumentCode === code));
  return {
    physical: { initial: count(physical.filter(item => item.phase === "initial")), final: count(physical.filter(item => item.phase === "final")) },
    questionnaires: ["GOES", "BPNES"].map(code => ({ code, initial: questionnaireDone(code, "initial"), final: questionnaireDone(code, "final") })),
    readings: count(items.filter(item => item.category === "theory")),
    quizzes: { done: scores.length, total: quizzes.length, mean: mean(scores) },
    plan: plan?.status ?? "pending", planTasks: Array.isArray(plan?.details.plan_items) ? plan.details.plan_items.length : 0,
    finalReflection: items.find(item => item.category === "reflections")?.state ?? "pending",
    sessions: { ...sessionAssessmentSummary(data, studentId, 1), reflections: [...logs.values()].filter(row => ["completed", "submitted"].includes(row.status) && typeof row.details.reflection === "string" && row.details.reflection.trim()).length },
  };
}

export function firstYearFinalGrades(student: GradebookStudent, items: AssessmentGradeItem[], grades: ReadonlyMap<string, PublishedAssessmentGrade>, work: FirstYearWork) {
  const own = items.filter(item => item.course_id === student.courseId && item.sa_code === "SA1");
  const grade = (key: string) => {
    const item = own.find(item => item.item_key === key);
    const score = item ? grades.get(assessmentGradeKey(student.id, item.id))?.score : undefined;
    return score !== undefined && Number.isFinite(score) && score >= 0 && score <= 10 ? score : null;
  };
  const completeMean = (values: (number | null)[]) => values.every(value => value !== null) ? mean(values as number[]) : null;
  const marks = [
    [
      { label: "Cuestionarios iniciales y finales (media de las dos notas de realización)", score: completeMean([grade("questionnaire-completion"), grade("final-questionnaire-completion")]) },
      { label: "Lectura y autoevaluación de bloques teóricos", score: grade("theory-self-assessment") },
      { label: "Plan personal completo", score: grade("personal-plan") },
      { label: "Reflexiones y perspectivas de futuro", score: grade("final-physical-reflection") },
    ],
    [{ label: "Test físicos de septiembre", score: grade("initial-assessment") }, { label: "Test físicos de diciembre", score: grade("final-physical-tests") }],
    [{ label: `Media docente de sesiones (${work.sessions.graded + work.sessions.absences}/${work.sessions.total} valoradas; ausencias excluidas)`, score: work.sessions.graded + work.sessions.absences === work.sessions.total ? work.sessions.mean : null },
      { label: `Reflexión diaria del plan (nota de seguimiento; ${work.sessions.reflections}/${work.sessions.total} entregadas)`, score: grade("session-follow-up") }],
  ];
  return firstYearFinalItems.map((block, index) => {
    const item = own.find(item => item.item_key === block.key);
    return { ...block, itemId: item?.id, marks: marks[index], score: completeMean(marks[index].map(mark => mark.score)), published: grade(block.key) };
  });
}
