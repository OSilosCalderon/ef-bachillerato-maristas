import { notFound } from "next/navigation";
import { TeacherStudentGrades } from "@/components/teacher-student-grades";
import { loadFirstYearStudentGradebook } from "@/lib/gradebook-server";
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const result = await loadFirstYearStudentGradebook((await params).id);
  if (!result) notFound();
  return <TeacherStudentGrades key={result.student.id} student={result.student} data={result.gradebook}/>;
}
