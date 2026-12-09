import { DashboardHeader } from "@/components/dashboard-header";
import { SecondYearSa4Layout } from "@/components/second-year-sa4-layout";
import { Sa4EventWorkspace } from "@/components/sa4-event-workspace";

export default function Page() {
  return <><DashboardHeader eyebrow="2º Bachillerato · SA4 · Evento" title="Evento en directo" description="Clasificación general, cuadros de juego, marcadores y seguimiento de los ocho torneos."/><SecondYearSa4Layout><Sa4EventWorkspace eventOnly/></SecondYearSa4Layout></>;
}
