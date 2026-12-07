import { notFound } from "next/navigation";
import { TeacherStudentWork } from "@/components/teacher-student-work";
import { loadFirstYearStudentWork } from "@/lib/gradebook-server";
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const work = await loadFirstYearStudentWork((await params).id);
  if (!work) notFound();
  return <TeacherStudentWork {...work} year={1}/>;
}
