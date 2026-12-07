"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return <section className="card m-5 space-y-4 p-6"><h1 className="text-xl font-bold">No se ha podido cargar el cuaderno</h1><p role="alert">Comprueba la conexión y vuelve a intentarlo. Las notas guardadas se conservan.</p><button type="button" className="min-h-11 rounded-xl bg-[#1e6b4f] px-4 py-2 font-bold text-white" onClick={reset}>Reintentar carga</button></section>;
}
