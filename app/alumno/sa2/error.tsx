"use client";
import Link from "next/link";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return <section className="card m-5 space-y-4 p-6"><h1 className="text-xl font-extrabold">No se ha podido cargar tu SA2</h1><p role="alert">Comprueba la conexión y reintenta la carga. Tu elección guardada se conserva. Si la situación sigue en preparación, vuelve al inicio.</p><div className="flex flex-wrap gap-3"><button type="button" onClick={reset} className="min-h-11 rounded-xl bg-emerald-800 px-5 py-3 font-bold text-white">Reintentar carga</button><Link className="inline-flex min-h-11 items-center rounded-xl border px-5 py-3 font-bold" href="/alumno">Volver al inicio</Link></div></section>;
}
