"use client";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ChartNoAxesCombined } from "lucide-react";
import { sa2ComparisonDifference, type FirstYearSa2Comparison } from "@/lib/first-year-sa2";

export function FirstYearSa2Comparison({ title, initial, final, unit }: FirstYearSa2Comparison) {
  const valid = (value: number | null) => value !== null && Number.isFinite(value) ? value : null;
  const pre = valid(initial), post = valid(final);
  const format = (value: number | null) => value === null ? "Sin registro" : `${value.toLocaleString("es")} ${unit}`.trim();
  const difference = sa2ComparisonDifference({ title, unit, initial: pre, final: post });
  return <article className="rounded-2xl border border-slate-200 bg-white p-5">
    <h3 className="font-extrabold text-slate-900">{title}</h3>
    {pre === null && post === null ? <div className="mt-4 grid min-h-44 place-content-center rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5 text-center"><ChartNoAxesCombined aria-hidden="true" className="mx-auto text-slate-400" size={32}/><p className="mt-3 text-sm font-bold text-slate-600">Tu gráfica aparecerá aquí</p><p className="mt-1 text-xs leading-5 text-slate-500">Cuando se definan las pruebas y haya resultados, verás tu comparación pretest–postest.</p></div> : <div className="mt-4 h-48" role="img" aria-label={`${title}. Pretest: ${format(pre)}. Postest: ${format(post)}.`}><ResponsiveContainer width="100%" height="100%"><BarChart data={[{ label: "Pretest", value: pre }, { label: "Postest", value: post }]} margin={{ left: 0, right: 12, top: 10, bottom: 0 }}><CartesianGrid vertical={false} strokeDasharray="3 3"/><XAxis dataKey="label" tick={{fontSize:12}}/><YAxis tick={{fontSize:12}} width={45}/><Tooltip formatter={value => [format(Number(value)), unit || "Resultado"]}/><Bar dataKey="value" fill="#1e6b4f" radius={[6,6,0,0]} maxBarSize={64}/></BarChart></ResponsiveContainer></div>}
    <dl className="mt-4 grid grid-cols-2 gap-3 text-sm"><div className="rounded-xl bg-slate-50 p-3"><dt className="text-xs text-slate-500">Pretest</dt><dd className="mt-1 font-bold">{format(pre)}</dd></div><div className="rounded-xl bg-emerald-50 p-3"><dt className="text-xs text-slate-500">Postest</dt><dd className="mt-1 font-bold">{format(post)}</dd></div></dl>
    {difference !== null && <p className="mt-3 text-sm text-slate-600">Diferencia postest − pretest: <strong>{difference > 0 ? "+" : ""}{format(difference)}</strong></p>}
  </article>;
}
