"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return <section className="card m-5 space-y-4 p-6"><h1 className="text-xl font-extrabold">No se ha podido cargar la SA2</h1><p role="alert">Comprueba la conexión y vuelve a intentarlo. Las elecciones y los registros guardados se conservan.</p><button type="button" className="min-h-11 rounded-xl bg-emerald-800 px-5 py-3 font-bold text-white" onClick={reset}>Reintentar carga</button></section>;
}
