import { Link } from "react-router";

export default function PaginaNoEncontrada() {
  return (
    <section className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/70 p-8 text-center">
      <h1 className="text-2xl font-bold text-white">Página no encontrada</h1>
      <p className="text-sm text-slate-300">
        La ruta solicitada no existe dentro de la biblioteca Lecturas para
        Todos.
      </p>
      <div className="pt-2">
        <Link
          to="/"
          className="inline-block rounded-lg bg-amber-400 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-amber-300"
        >
          Volver al catálogo
        </Link>
      </div>
    </section>
  );
}