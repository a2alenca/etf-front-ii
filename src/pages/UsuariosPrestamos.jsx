export default function UsuariosPrestamos({
  usuarios = [],
  onRecargar,
  cargando,
  error,
}) {
  return (
    <section className="space-y-8">
      <div className="flex flex-col justify-between gap-4 border-b border-neutral-800 pb-5 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-white">
            Usuarios y Libros Prestados
          </h1>
          <p className="mt-1 text-sm text-neutral-400">
            Detalle de lectores, libros en préstamo (título, autor, ISBN) y
            fechas de préstamo y devolución.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onRecargar?.("Todos", "")}
          disabled={cargando}
          className="border border-white bg-white px-3.5 py-1.5 text-sm font-medium text-neutral-950 transition-colors hover:bg-neutral-200 disabled:opacity-40"
        >
          Actualizar
        </button>
      </div>

      {cargando && (
        <p role="status" className="text-sm text-neutral-300">
          Cargando usuarios y préstamos...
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
            onClick={() => onRecargar?.("Todos", "")}
            disabled={cargando}
            className="border border-white px-3 py-1 text-xs font-medium text-white transition-colors hover:bg-white hover:text-neutral-950"
          >
            Reintentar
          </button>
        </div>
      )}

      {!cargando && !error && usuarios.length === 0 && (
        <p className="border border-neutral-800 bg-neutral-900/40 p-6 text-sm text-neutral-400">
          No hay usuarios registrados para mostrar.
        </p>
      )}

      {!cargando && usuarios.length > 0 && (
        <div className="grid gap-5 md:grid-cols-2">
          {usuarios.map((usuario) => (
            <article
              key={usuario.id}
              className="space-y-4 border border-neutral-800 bg-neutral-900/35 p-5"
            >
              <div className="border-b border-neutral-800/80 pb-3">
                <h2 className="text-lg font-semibold text-white">
                  {usuario.nombre}
                </h2>
                {usuario.correo && (
                  <p className="mt-0.5 font-mono text-xs text-neutral-400">
                    {usuario.correo}
                  </p>
                )}
              </div>

              <div className="space-y-2.5">
                <h3 className="text-[11px] font-medium uppercase tracking-wider text-neutral-400">
                  Libros en préstamo ({usuario.librosPrestados?.length ?? 0})
                </h3>

                {usuario.librosPrestados?.length > 0 ? (
                  <ul className="divide-y divide-neutral-800/80 border-y border-neutral-800/80">
                    {usuario.librosPrestados.map((prestamo) => (
                      <li key={prestamo.prestamoId} className="space-y-1 py-3 text-xs">
                        <p className="text-sm font-semibold text-white">
                          {prestamo.titulo}
                        </p>
                        <p className="text-neutral-300">
                          Autor: <span className="text-neutral-200">{prestamo.autor}</span> ·{" "}
                          <span className="font-mono text-[11px] text-neutral-400">
                            ISBN: {prestamo.isbn}
                          </span>
                        </p>
                        <p className="pt-0.5 font-mono text-[11px] text-neutral-400">
                          Préstamo:{" "}
                          <strong className="font-medium text-neutral-200">
                            {prestamo.fechaPrestamo}
                          </strong>{" "}
                          · Devolución:{" "}
                          <strong className="font-medium text-neutral-200">
                            {prestamo.fechaDevolucion}
                          </strong>
                        </p>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-neutral-400">
                    Este usuario no tiene libros prestados actualmente.
                  </p>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}