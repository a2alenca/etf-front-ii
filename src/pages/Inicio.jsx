import { Link } from "react-router";

export default function Inicio() {
  return (
    <section className="space-y-6 rounded-2xl border border-slate-800 bg-slate-900/70 p-8">
      <div className="space-y-2">
        <span className="inline-block rounded-full bg-amber-400/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-amber-300">
          Biblioteca Lecturas para Todos
        </span>
        <h1 className="text-3xl font-bold tracking-tight text-white">
          Consulta de Libros, Géneros y Préstamos
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-slate-300">
          Explora el catálogo por género literario (hasta 10 libros por género),
          revisa la disponibilidad de copias y consulta los usuarios con
          préstamos activos y sus fechas de devolución.
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        <Link
          to="/"
          className="rounded-lg bg-amber-400 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-amber-300"
        >
          Ver catálogo por género
        </Link>

        <Link
          to="/usuarios"
          className="rounded-lg border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-100 transition hover:bg-slate-700"
        >
          Ver usuarios y préstamos
        </Link>
      </div>
    </section>
  );
}