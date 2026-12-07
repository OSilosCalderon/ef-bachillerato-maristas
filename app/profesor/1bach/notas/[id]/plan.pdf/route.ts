import { loadSecondYearSavedPlan } from "@/lib/gradebook-server";
import { buildPersonalPlanPdf } from "@/lib/personal-plan-pdf";
import { savedPlanPdfData } from "@/lib/saved-plan-pdf";
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const saved = await loadSecondYearSavedPlan((await params).id, 1);
  const headers = { "Cache-Control": "private, no-store" };
  if (!saved) return new Response("No se ha encontrado un plan guardado.", { status: 404, headers });
  return new Response(buildPersonalPlanPdf(savedPlanPdfData(saved.plan, saved.student, 1)), { headers: { ...headers, "Content-Type": "application/pdf", "Content-Disposition": 'inline; filename="plan-personal-1bach.pdf"' } });
}
