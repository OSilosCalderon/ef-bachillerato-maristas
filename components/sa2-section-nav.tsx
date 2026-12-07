"use client";

import Link from "next/link";
import { firstYearSa2Steps, type FirstYearSa2Step } from "@/lib/first-year-sa2";

export function Sa2SectionNav({ step = "deportes", onStep, onBeforeNavigate }: { step?: FirstYearSa2Step; onStep?: (step: FirstYearSa2Step) => void; onBeforeNavigate?: (event: { preventDefault: () => void }) => void }) {
  return (
    <nav aria-label="Pasos de la SA2" className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-6">
      {firstYearSa2Steps.map((item, index) => {
        const props = { "aria-current": step === item.id ? "step" as const : undefined, className: `flex min-h-12 items-center gap-2 rounded-xl border px-3 py-3 text-left text-sm font-bold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 ${step === item.id ? "border-emerald-600 bg-emerald-50 text-emerald-900" : "border-slate-200 bg-white text-slate-600 hover:border-emerald-400"}` };
        const label = <><span aria-hidden="true" className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-slate-100 text-xs">{index + 1}</span>{item.title}</>;
        return onStep ? <button key={item.id} type="button" {...props} onClick={() => onStep(item.id)}>{label}</button> : <Link key={item.id} {...props} onClick={onBeforeNavigate} prefetch={false} href={`/alumno/sa2?paso=${item.id}`}>{label}</Link>;
      })}
    </nav>
  );
}
