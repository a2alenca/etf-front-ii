import { useQuery } from "@apollo/client/react";
import { Link, useParams, useSearchParams } from "react-router";
import { OBTENER_DETALLE_LIBRO } from "../graphql/operaciones";

const MENSAJE_ERROR_DEFECTO = "No fue posible obtener el detalle del libro.";

export default function DetalleLibro() {
  const { id } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const simularError = searchParams.get("error") === "graphql";

  const { data, loading, error, refetch } = useQuery(OBTENER_DETALLE_LIBRO, {
    variables: { id, simularError },
    notifyOnNetworkStatusChange: false,
  });

  const libro = data?.libro;
  const mensajeError = error?.message || MENSAJE_ERROR_DEFECTO;

  return (
    <section className="space-y-8">
      <div className="flex flex-col justify-between gap-4 border-b border-neutral-800 pb-5 md:flex-row md:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-white">
            Detalle del Libro
          </h1>
          <p className="mt-1 text-sm text-neutral-400">
            Consulta individual mediante GraphQL simulado con MSW y disponibilidad
            de préstamos.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/"
            className="border border-neutral-700 bg-neutral-900 px-3.5 py-1.5 text-sm font-medium text-neutral-200 transition-colors hover:border-neutral-500 hover:text-white"
          >
            Volver al catálogo
          </Link>

          {simularError ? (
            <button
              type="button"
              onClick={() => setSearchParams({})}
              className="border border-white bg-white px-3.5 py-1.5 text-sm font-medium text-neutral-950 transition-colors hover:bg-neutral-200"
            >
              Desactivar error simulado
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setSearchParams({ error: "graphql" })}
              className="border border-neutral-800 bg-transparent px-3.5 py-1.5 text-sm text-neutral-300 transition-colors hover:border-neutral-600 hover:text-white"
            >
              Simular error GraphQL
            </button>
          )}
        </div>
      </div>

      {loading && (
        <p role="status" className="text-sm text-neutral-300">
          Cargando detalle del libro...
        </p>
      )}

      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-4 border border-neutral-500 bg-neutral-900 p-4 text-sm text-white"
        >
          <p>{mensajeError}</p>

          {!simularError && (
            <button
              type="button"
              onClick={() => refetch()}
              disabled={loading}
              className="border border-white px-3 py-1 text-xs font-medium text-white transition-colors hover:bg-white hover:text-neutral-950"
            >
              Reintentar
            </button>
          )}
        </div>
      )}

      {!loading && !error && !libro && (
        <div
          role="alert"
          className="space-y-3 border border-neutral-600 bg-neutral-900/50 p-5 text-sm text-neutral-200"
        >
          <p>
            No se encontró un libro con el identificador {id}. Verifica el
            enlace o vuelve al catálogo.
          </p>
          <Link
            to="/"
            className="inline-block text-xs font-medium uppercase tracking-wider text-white underline underline-offset-4 hover:text-neutral-300"
          >
            Volver al catálogo
          </Link>
        </div>
      )}

      {!loading && !error && libro && (
        <article className="space-y-6 border border-neutral-800 bg-neutral-900/35 p-6">
          <div className="space-y-1.5 border-b border-neutral-800 pb-5">
            <span className="text-[11px] uppercase tracking-widest text-neutral-400">
              {libro.genero}
            </span>
            <h2 className="text-2xl font-semibold text-white">
              {libro.titulo}
            </h2>
            <p className="pt-1 text-sm text-neutral-300">
              Autor: <strong className="font-medium text-white">{libro.autor}</strong> ·{" "}
              <span className="font-mono text-xs text-neutral-400">
                ISBN:{" "}
                <strong className="font-normal text-neutral-200">
                  {libro.isbn}
                </strong>
              </span>
            </p>
          </div>

          <dl className="grid gap-4 border-b border-neutral-800 pb-5 sm:grid-cols-3">
            <div>
              <dt className="text-xs uppercase tracking-wider text-neutral-400">
                Copias totales
              </dt>
              <dd className="mt-1 text-xl font-semibold text-white">
                {libro.copiasTotales}
              </dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wider text-neutral-400">
                Copias prestadas
              </dt>
              <dd className="mt-1 text-xl font-semibold text-white">
                {libro.copiasPrestadas}
              </dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wider text-neutral-400">
                Copias disponibles
              </dt>
              <dd className="mt-1 text-xl font-semibold text-white">
                {libro.copiasDisponibles}
              </dd>
            </div>
          </dl>

          <div className="space-y-3">
            <h3 className="text-xs font-medium uppercase tracking-wider text-neutral-400">
              Usuarios con préstamos activos de este libro
            </h3>

            {libro.usuariosConPrestamo?.length > 0 ? (
              <ul className="divide-y divide-neutral-800/80 border-y border-neutral-800/80">
                {libro.usuariosConPrestamo.map((prestamo) => (
                  <li
                    key={prestamo.prestamoId}
                    className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
                  >
                    <span className="font-semibold text-white">
                      {prestamo.nombreUsuario}
                    </span>
                    <span className="font-mono text-xs text-neutral-300">
                      Préstamo:{" "}
                      <strong className="font-medium text-white">
                        {prestamo.fechaPrestamo}
                      </strong>{" "}
                      · Devolución:{" "}
                      <strong className="font-medium text-white">
                        {prestamo.fechaDevolucion}
                      </strong>
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-neutral-400">
                Todas las copias de este libro se encuentran disponibles en
                biblioteca.
              </p>
            )}
          </div>
        </article>
      )}
    </section>
  );
}