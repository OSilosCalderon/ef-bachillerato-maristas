import { FirstYearNotebook } from "@/components/first-year-notebook";
import { loadFirstYearNotebook } from "@/lib/gradebook-server";

export default async function Page() {
  return <div className="mx-auto max-w-[100rem] p-5 sm:p-8"><FirstYearNotebook data={await loadFirstYearNotebook()}/></div>;
}
