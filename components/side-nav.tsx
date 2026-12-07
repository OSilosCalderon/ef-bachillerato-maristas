"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useSearchParams } from "next/navigation";
import {
  CalendarDays, BarChart3, BookOpen, ClipboardCheck, Download, Dumbbell, Eye, FileText, Gauge, GraduationCap, HeartPulse,
  Home, PlusCircle, Settings, Sparkles, User, Users
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

type NavItem = { label: string; mobileLabel?: string; href: string; icon: LucideIcon; logo?: string };

const firstYearItems: NavItem[] = [
  { label: "Mi agenda", mobileLabel: "Agenda", href: "/alumno/agenda", icon: CalendarDays },
  { label: "Inicio", href: "/alumno", icon: Home },
  { label: "Olimpiada Marista Lisboa", mobileLabel: "Lisboa 2027", href: "/alumno/olimpiada-lisboa", icon: Sparkles, logo: "/olimpiada-lisboa/logo-lisboa-2027.png" },
  { label: "Mi progreso", mobileLabel: "Progreso", href: "/alumno/progreso", icon: BarChart3 },
  { label: "Mis calificaciones", mobileLabel: "Mis notas", href: "/alumno/calificaciones", icon: GraduationCap },
  { label: "Contenidos teóricos SA1", mobileLabel: "Teoría SA1", href: "/alumno/sa1/contenidos", icon: GraduationCap },
  { label: "SA1 Salud", mobileLabel: "SA1", href: "/alumno/sa1", icon: HeartPulse },
  { label: "SA2 Deportes", mobileLabel: "SA2", href: "/alumno/sa2", icon: Dumbbell },
  { label: "SA3 Ocio activo", mobileLabel: "SA3", href: "/alumno/sa3", icon: Sparkles },
  { label: "Autoevaluación", mobileLabel: "Autoeval.", href: "/alumno/autoevaluacion", icon: ClipboardCheck },
  { label: "Mi perfil", mobileLabel: "Perfil", href: "/alumno/perfil", icon: User },
];

const secondYearItems: NavItem[] = [
  { label: "Mi agenda", mobileLabel: "Agenda", href: "/alumno/2bach/agenda", icon: CalendarDays },
  { label: "Inicio", href: "/alumno", icon: Home },
  { label: "Mi progreso", mobileLabel: "Progreso", href: "/alumno/progreso", icon: BarChart3 },
  { label: "Mis calificaciones", mobileLabel: "Mis notas", href: "/alumno/calificaciones", icon: GraduationCap },
  { label: "Teoría y autoevaluación de SA", mobileLabel: "Teoría", href: "/alumno/apuntes-entrenamiento", icon: GraduationCap },
  { label: "SA1 Punto de partida", mobileLabel: "SA1", href: "/alumno/2bach/sa1", icon: Gauge },
  { label: "SA2 Condición física", mobileLabel: "SA2", href: "/alumno/2bach/sa2", icon: Dumbbell },
  { label: "SA3 Hábitos saludables", mobileLabel: "SA3", href: "/alumno/2bach/sa3", icon: HeartPulse },
  { label: "SA4 Evento deportivo", mobileLabel: "SA4", href: "/alumno/2bach/sa4", icon: ClipboardCheck },
  { label: "SA5 Cultura y expresión", mobileLabel: "SA5", href: "/alumno/2bach/sa5", icon: Sparkles },
  { label: "SA6 Comunidad activa", mobileLabel: "SA6", href: "/alumno/2bach/sa6", icon: Users },
  { label: "Mi perfil", mobileLabel: "Perfil", href: "/alumno/perfil", icon: User },
];

const teacherItems: NavItem[] = [
  { label: "Olimpiada Lisboa · 1º", mobileLabel: "Lisboa 1º", href: "/profesor/olimpiada-lisboa", icon: Sparkles, logo: "/olimpiada-lisboa/logo-lisboa-2027.png" },
  { label: "Ver como alumno", mobileLabel: "Vista alumno", href: "/profesor/vista-alumno", icon: Eye },
  { label: "Activar situaciones", mobileLabel: "Activar SA", href: "/profesor/situaciones", icon: BookOpen },
  { label: "Agenda de clases", mobileLabel: "Agenda", href: "/profesor/agenda", icon: CalendarDays },
  { label: "Publicar calificaciones", mobileLabel: "Publicar notas", href: "/profesor/calificaciones", icon: GraduationCap },
  { label: "Notas de todos · 1º", mobileLabel: "Notas 1º", href: "/profesor/1bach/notas", icon: ClipboardCheck },
  { label: "Notas de todos · 2º", mobileLabel: "Notas 2º", href: "/profesor/2bach/notas", icon: GraduationCap },
  { label: "Calificar sesiones · 1º SA1", mobileLabel: "Calificar 1º", href: "/profesor/calificar-sesiones?curso=1", icon: ClipboardCheck },
  { label: "Calificar sesiones · 2º SA2", mobileLabel: "Calificar", href: "/profesor/calificar-sesiones", icon: ClipboardCheck },
  { label: "Resultados del alumnado", mobileLabel: "Resultados", href: "/profesor", icon: Gauge },
  { label: "Alumnado", href: "/profesor/alumnado", icon: Users },
  { label: "Cuestionarios", mobileLabel: "Tests", href: "/profesor/cuestionarios", icon: ClipboardCheck },
  { label: "Crear actividad", mobileLabel: "Crear", href: "/profesor/crear-actividad", icon: PlusCircle },
  { label: "Contenidos", href: "/profesor/contenidos", icon: BookOpen },
  { label: "Documentos", mobileLabel: "Docs", href: "/profesor/documentos", icon: FileText },
  { label: "Exportar", href: "/profesor/exportar", icon: Download },
  { label: "1º · SA1", mobileLabel: "1º SA1", href: "/profesor/sa1", icon: HeartPulse },
  { label: "1º · SA2", mobileLabel: "1º SA2", href: "/profesor/sa2", icon: Dumbbell },
  { label: "1º · SA3", mobileLabel: "1º SA3", href: "/profesor/sa3", icon: Sparkles },
  { label: "2º · SA1 Punto de partida", mobileLabel: "2º SA1", href: "/profesor/2bach/sa1", icon: Gauge },
  { label: "2º · SA2 Condición física", mobileLabel: "2º SA2", href: "/profesor/2bach/sa2", icon: Dumbbell },
  { label: "2º · SA3 Hábitos saludables", mobileLabel: "2º SA3", href: "/profesor/2bach/sa3", icon: HeartPulse },
  { label: "2º · SA4 Evento deportivo", mobileLabel: "2º SA4", href: "/profesor/2bach/sa4", icon: ClipboardCheck },
  { label: "2º · SA5 Cultura y expresión", mobileLabel: "2º SA5", href: "/profesor/2bach/sa5", icon: Sparkles },
  { label: "2º · SA6 Comunidad activa", mobileLabel: "2º SA6", href: "/profesor/2bach/sa6", icon: Users },
  { label: "Configuración", mobileLabel: "Ajustes", href: "/profesor/configuracion", icon: Settings },
];

export function SideNav({ role, courseYear = 1, visibleSituations }: { role: "student" | "teacher"; courseYear?: 1 | 2; visibleSituations?: string[] }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const items = (role === "teacher" ? teacherItems : courseYear === 2 ? secondYearItems : firstYearItems).filter((item) => { const sa = item.href.match(/\/sa([1-6])(?:\/|$)/); return role === "teacher" || !sa || !visibleSituations || visibleSituations.includes(`SA${sa[1]}`); });
  const root = role === "student" ? "/alumno" : "/profesor";
  const isActive = (href: string) => href.startsWith("/profesor/calificar-sesiones")
    ? pathname === "/profesor/calificar-sesiones" && (searchParams.get("curso") === "1" ? href.includes("curso=1") : !href.includes("curso=1"))
    : href === root ? pathname === href : pathname.startsWith(href);
  const courseLabel = role === "teacher" ? "EF · Bachillerato" : `EF · ${courseYear}º Bachillerato`;

  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-white/10 bg-[#071f1c] px-4 py-6 text-white lg:block">
        <Link href="/" className="mb-8 block rounded-xl px-3 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1e6b4f]">
          <div className="text-xs font-bold uppercase tracking-[.2em] text-[#b8f34a]">Maristas Badajoz</div>
          <div className="mt-1 text-lg font-extrabold text-white">{courseLabel}</div>
        </Link>
        <nav aria-label={role === "student" ? "Navegación del alumnado" : "Navegación del profesorado"} className="max-h-[calc(100dvh-220px)] space-y-1 overflow-y-auto">
          {items.map((item) => {
            const active = isActive(item.href);
            const Icon = item.icon;
            return <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined} className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b8f34a] ${active ? "bg-[#b8f34a] text-[#10221d]" : "text-slate-300 hover:bg-white/10 hover:text-white"}`}>{item.logo ? <Image src={item.logo} alt="" width={40} height={22} className="h-7 w-10 shrink-0 rounded bg-white p-0.5 object-contain"/> : <Icon size={19}/>} {item.label}</Link>;
          })}
        </nav>
        <div className="absolute bottom-5 left-4 right-4 rounded-2xl border border-white/10 bg-white/5 p-4 text-white">
          <div className="text-xs uppercase tracking-wider text-[#b8f34a]">Entorno privado</div>
          <div className="mt-1 text-sm font-semibold">{role === "student" ? `Vista alumno/a · ${courseYear}º` : "Vista profesor/a"}</div>
        </div>
      </aside>

      <nav aria-label="Navegación móvil" className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[#071f1c]/95 px-2 pb-[max(.5rem,env(safe-area-inset-bottom))] pt-2 text-white backdrop-blur lg:hidden">
        <div className="flex gap-1 overflow-x-auto overscroll-x-contain">
          {items.map((item) => {
            const active = isActive(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-label={item.label}
                aria-current={active ? "page" : undefined}
                className={`flex w-[70px] shrink-0 flex-col items-center gap-1 rounded-xl px-1 py-2 text-center text-[10px] font-semibold leading-tight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b8f34a] ${active ? "bg-[#b8f34a] text-[#10221d]" : "text-slate-300"}`}
              >
                {item.logo ? <Image src={item.logo} alt="" width={32} height={18} className="h-[18px] w-8 rounded bg-white object-contain"/> : <Icon size={18}/>}
                <span className="block w-full truncate">{item.mobileLabel ?? item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}





