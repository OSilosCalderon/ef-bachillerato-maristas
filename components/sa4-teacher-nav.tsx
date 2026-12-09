"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function Sa4TeacherNav() {
  const pathname = usePathname();
  return <nav aria-label="Apartados docentes de SA4" className="flex flex-wrap gap-3">{[
    { href: "/profesor/2bach/sa4/evento", title: "Evento en directo" },
    { href: "/profesor/2bach/sa4", title: "Preparación y evaluación" },
  ].map(item => <Link key={item.href} href={item.href} aria-current={pathname === item.href ? "page" : undefined} className="min-h-11 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-bold text-slate-700 aria-[current=page]:border-emerald-700 aria-[current=page]:bg-emerald-50 aria-[current=page]:text-emerald-900">{item.title}</Link>)}</nav>;
}
