import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { graphql, HttpResponse } from "msw";
import { Route, Routes } from "react-router";
import { GRAPHQL_ENDPOINT } from "../graphql/endpoint";
import DetalleLibro from "../pages/DetalleLibro";
import { server } from "../mocks/server";
import { ESPERA_MS, renderizar } from "../pruebas/render";

const apiGraphql = graphql.link(GRAPHQL_ENDPOINT);

const libroEjemplo = {
  id: 1,
  titulo: "Cien años de soledad",
  autor: "Gabriel García Márquez",
  isbn: "978-0307474728",
  genero: "Realismo mágico",
  copiasTotales: 4,
  copiasPrestadas: 2,
  copiasDisponibles: 2,
  usuariosConPrestamo: [
    {
      prestamoId: "p-101",
      usuarioId: 1,
      nombreUsuario: "Camila Soto",
      fechaPrestamo: "2026-11-25",
      fechaDevolucion: "2026-12-16",
    },
    {
      prestamoId: "p-102",
      usuarioId: 2,
      nombreUsuario: "Matías Rojas",
      fechaPrestamo: "2026-12-01",
      fechaDevolucion: "2026-12-22",
    },
  ],
};

function renderizarDetalle(ruta = "/libros/1") {
  return renderizar(
    <Routes>
      <Route path="/libros/:id" element={<DetalleLibro />} />
    </Routes>,
    { initialEntries: [ruta], conApollo: true }
  );
}

describe("DetalleLibro", () => {
  it("debería mostrar la carga y luego el detalle obtenido por GraphQL", async () => {
    renderizarDetalle();

    expect(screen.getByRole("status")).toHaveTextContent(
      "Cargando detalle del libro..."
    );

    expect(
      await screen.findByRole(
        "heading",
        { name: "Cien años de soledad" },
        { timeout: ESPERA_MS }
      )
    ).toBeInTheDocument();

    expect(screen.getByText(/Gabriel García Márquez/)).toBeInTheDocument();
    expect(screen.getByText(/978-0307474728/)).toBeInTheDocument();
    expect(screen.getByText("Realismo mágico")).toBeInTheDocument();
    expect(screen.getByText("Camila Soto")).toBeInTheDocument();
    expect(screen.getByText("Matías Rojas")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Volver al catálogo" })
    ).toHaveAttribute("href", "/");
  }, ESPERA_MS);

  it("debería informar cuando el identificador no existe", async () => {
    renderizarDetalle("/libros/999");

    expect(
      await screen.findByRole("alert", {}, { timeout: ESPERA_MS })
    ).toHaveTextContent("No se encontró un libro con el identificador 999.");
  }, ESPERA_MS);

  it("debería mostrar el error GraphQL y recuperarse al reintentar", async () => {
    const usuario = userEvent.setup();
    let llamadas = 0;

    server.use(
      apiGraphql.query("ObtenerDetalleLibro", () => {
        llamadas += 1;

        if (llamadas === 1) {
          return HttpResponse.json(
            {
              errors: [
                {
                  message: "No fue posible obtener el detalle del libro.",
                },
              ],
            },
            { status: 500 }
          );
        }

        return HttpResponse.json({
          data: { libro: libroEjemplo },
        });
      })
    );

    renderizarDetalle();

    expect(
      await screen.findByRole("alert", {}, { timeout: ESPERA_MS })
    ).toHaveTextContent("No fue posible obtener el detalle del libro.");

    await usuario.click(screen.getByRole("button", { name: "Reintentar" }));

    expect(
      await screen.findByRole(
        "heading",
        { name: "Cien años de soledad" },
        { timeout: ESPERA_MS }
      )
    ).toBeInTheDocument();
    expect(llamadas).toBe(2);
  }, ESPERA_MS);

  it("debería mostrar el error simulado por query string sin botón Reintentar", async () => {
    renderizarDetalle("/libros/1?error=graphql");

    expect(
      await screen.findByRole("alert", {}, { timeout: ESPERA_MS })
    ).toHaveTextContent("No fue posible obtener el detalle del libro.");

    expect(
      screen.getByRole("button", { name: "Desactivar error simulado" })
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Reintentar" })
    ).not.toBeInTheDocument();
  }, ESPERA_MS);

  it("debería activar el error simulado desde el detalle exitoso", async () => {
    const usuario = userEvent.setup();
    renderizarDetalle();

    await screen.findByRole(
      "heading",
      { name: "Cien años de soledad" },
      { timeout: ESPERA_MS }
    );

    await usuario.click(
      screen.getByRole("button", { name: "Simular error GraphQL" })
    );

    expect(
      await screen.findByRole("alert", {}, { timeout: ESPERA_MS })
    ).toHaveTextContent("No fue posible obtener el detalle del libro.");
  }, ESPERA_MS);

  it("debería desactivar el error simulado y volver a mostrar el detalle", async () => {
    const usuario = userEvent.setup();
    renderizarDetalle("/libros/1?error=graphql");

    await screen.findByRole("alert", {}, { timeout: ESPERA_MS });

    await usuario.click(
      screen.getByRole("button", { name: "Desactivar error simulado" })
    );

    expect(
      await screen.findByRole(
        "heading",
        { name: "Cien años de soledad" },
        { timeout: ESPERA_MS }
      )
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: "Simular error GraphQL" })
    ).toBeInTheDocument();
  }, ESPERA_MS);
});