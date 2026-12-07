import { requireRole } from "@/lib/auth/guards";
import { DashboardHeader } from "@/components/dashboard-header";
import { FirstYearSa2Workspace } from "@/components/first-year-sa2-workspace";

export default async function Page() {
  await requireRole("teacher");
  return <><DashboardHeader eyebrow="1º · SA2 · Vista previa" title="Habilidades motrices específicas · Deportes" description="Revisa el recorrido y la elección de deportes antes de preparar las pruebas y las consignas."/><FirstYearSa2Workspace choice={null} preview/></>;
}
