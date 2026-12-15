import { Link } from "react-router";
import { limitarPorGenero } from "../utils/limitarPorGenero";

export default function CatalogoLibros({
  libros = [],
  generos = [],
  generoSeleccionado = "Todos",
  onSeleccionarGenero,
  onRecargar,
  cargando,
  error,
}) {
  const librosVisibles = limitarPorGenero(libros);

  const opcionesGenero = ["Todos", ...generos];

  return (
    <section className="space-y-8">
      <div className="flex flex-col justify-between gap-4 border-b border-neutral-800 pb-5 lg:flex-row lg:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-white">
            Catálogo de Libros por Género
          </h1>
          <p className="mt-1 text-sm text-neutral-400">
            Consulta de disponibilidad de copias y préstamos activos (máximo 10
            libros por género).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <label
            htmlFor="filtro-genero"
            className="text-xs uppercase tracking-wider text-neutral-400"
          >
            Género:
          </label>
          <select
            id="filtro-genero"
            aria-label="Filtrar por género"
            value={generoSeleccionado}
            onChange={(e) => onSeleccionarGenero?.(e.target.value)}
            className="border border-neutral-700 bg-neutral-900 px-3 py-1.5 text-sm text-white transition-colors focus:border-white focus:outline-none"
          >
            {opcionesGenero.map((genero) => (
              <option key={genero} value={genero}>
                {genero}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => onRecargar?.(generoSeleccionado, "")}
            disabled={cargando}
            className="border border-white bg-white px-3.5 py-1.5 text-sm font-medium text-neutral-950 transition-colors hover:bg-neutral-200 disabled:opacity-40"
          >
            Actualizar
          </button>

          <button
            type="button"
            onClick={() => onRecargar?.(generoSeleccionado, "404")}
            disabled={cargando}
            className="border border-neutral-800 bg-transparent px-3 py-1.5 text-xs text-neutral-300 transition-colors hover:border-neutral-600 hover:text-white disabled:opacity-40"
          >
            Simular 404
          </button>

          <button
            type="button"
            onClick={() => onRecargar?.(generoSeleccionado, "500")}
            disabled={cargando}
            className="border border-neutral-800 bg-transparent px-3 py-1.5 text-xs text-neutral-300 transition-colors hover:border-neutral-600 hover:text-white disabled:opacity-40"
          >
            Simular 500
          </button>
        </div>
      </div>

      {cargando && (
        <p role="status" className="text-sm text-neutral-300">
          Cargando catálogo de libros...
        </p>
      )}

      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-4 border border-neutral-500 bg-neutral-900 p-4 text-sm text-white"
        >
          <p>{error}</p>
          <button
            type="button"
            onClick={() => onRecargar?.(generoSeleccionado, "")}
            disabled={cargando}
            className="border border-white px-3 py-1 text-xs font-medium text-white transition-colors hover:bg-white hover:text-neutral-950"
          >
            Reintentar
          </button>
        </div>
      )}

      {!cargando && !error && librosVisibles.length === 0 && (
        <p className="border border-neutral-800 bg-neutral-900/40 p-6 text-sm text-neutral-400">
          No hay libros disponibles para el género seleccionado.
        </p>
      )}

      {!cargando && librosVisibles.length > 0 && (
        <div className="grid gap-5 md:grid-cols-2">
          {librosVisibles.map((libro) => (
            <article
              key={libro.id}
              className="flex flex-col justify-between border border-neutral-800 bg-neutral-900/35 p-5"
            >
              <div className="space-y-4">
                <div className="border-b border-neutral-800/80 pb-3">
                  <span className="text-[11px] uppercase tracking-widest text-neutral-400">
                    {libro.genero}
                  </span>
                  <h2 className="mt-1 text-lg font-semibold text-white">
                    {libro.titulo}
                  </h2>
                  <p className="mt-1 text-sm text-neutral-300">
                    Autor:{" "}
                    <span className="font-medium text-white">
                      {libro.autor}
                    </span>
                  </p>
                  <p className="mt-0.5 font-mono text-xs text-neutral-400">
                    ISBN: {libro.isbn}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3 border-b border-neutral-800/80 pb-3 text-xs">
                  <div>
                    <span className="text-neutral-400">Copias prestadas: </span>
                    <strong className="font-semibold text-white">
                      {libro.copiasPrestadas}
                    </strong>
                  </div>
                  <div>
                    <span className="text-neutral-400">
                      Copias disponibles:{" "}
                    </span>
                    <strong className="font-semibold text-white">
                      {libro.copiasDisponibles}
                    </strong>
                  </div>
                </div>

                <div className="space-y-2">
                  <h3 className="text-[11px] font-medium uppercase tracking-wider text-neutral-400">
                    Usuarios con copias prestadas actualmente
                  </h3>
                  {libro.usuariosConPrestamo?.length > 0 ? (
                    <ul className="divide-y divide-neutral-800/70 border-y border-neutral-800/70 text-xs text-neutral-300">
                      {libro.usuariosConPrestamo.map((prestamo) => (
                        <li
                          key={prestamo.prestamoId}
                          className="py-2 font-mono text-[11px]"
                        >
                          <span className="font-sans text-xs font-semibold text-white">
                            {prestamo.nombreUsuario}
                          </span>{" "}
                          · Préstamo: {prestamo.fechaPrestamo} · Devolución:{" "}
                          {prestamo.fechaDevolucion}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-xs text-neutral-400">
                      Sin copias prestadas actualmente.
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-5 pt-3">
                <Link
                  to={`/libros/${libro.id}`}
                  className="text-xs font-medium uppercase tracking-wider text-white underline underline-offset-4 transition-colors hover:text-neutral-300"
                >
                  Ver detalle (GraphQL)
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}