import { DashboardHeader } from "@/components/dashboard-header";
import { FirstYearSa2Workspace } from "@/components/first-year-sa2-workspace";
import { firstYearSa2Step } from "@/lib/first-year-sa2";
import { loadFirstYearSa2Choice } from "@/lib/first-year-sa2-server";

export default async function Page({ searchParams }: { searchParams: Promise<{ paso?: string }> }) {
  const step = firstYearSa2Step((await searchParams).paso);
  const choice = await loadFirstYearSa2Choice();
  return <><DashboardHeader eyebrow="1º · SA2" title="Habilidades motrices específicas · Deportes" description="Elige, conoce tu punto de partida, entrena y compara tu evolución."/><FirstYearSa2Workspace choice={choice} initialStep={step}/></>;
}
