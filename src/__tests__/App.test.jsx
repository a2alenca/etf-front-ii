import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import App from "../App";
import { server } from "../mocks/server";
import { ESPERA_MS, renderizar } from "../pruebas/render";

describe("App - Biblioteca Lecturas para Todos", () => {
  it("debería mostrar el estado de carga y luego el catálogo inicial", async () => {
    renderizar(<App />, { initialEntries: ["/"] });

    expect(screen.getByRole("status")).toHaveTextContent(
      "Cargando catálogo de libros..."
    );

    expect(
      await screen.findByRole(
        "heading",
        { name: "Cien años de soledad" },
        { timeout: ESPERA_MS }
      )
    ).toBeInTheDocument();

    expect(
      screen.queryByText("Cargando catálogo de libros...")
    ).not.toBeInTheDocument();
  }, ESPERA_MS);

  it("debería filtrar por género y limitar a máximo 10 libros", async () => {
    const usuario = userEvent.setup();
    renderizar(<App />, { initialEntries: ["/"] });

    await screen.findByRole(
      "heading",
      { name: "Cien años de soledad" },
      { timeout: ESPERA_MS }
    );

    await usuario.selectOptions(
      screen.getByRole("combobox", { name: /filtrar por género/i }),
      "Ciencia ficción"
    );

    await screen.findByRole(
      "heading",
      { name: "Dune" },
      { timeout: ESPERA_MS }
    );

    const tarjetas = screen.getAllByRole("article");
    expect(tarjetas.length).toBeLessThanOrEqual(10);
  }, ESPERA_MS);

  it("debería navegar a Usuarios y préstamos y mostrar libros prestados", async () => {
    const usuario = userEvent.setup();
    renderizar(<App />, { initialEntries: ["/"] });

    await screen.findByRole(
      "heading",
      { name: "Cien años de soledad" },
      { timeout: ESPERA_MS }
    );

    await usuario.click(
      screen.getByRole("link", { name: "Usuarios y préstamos" })
    );

    expect(
      await screen.findByRole(
        "heading",
        { name: "Usuarios y Libros Prestados" },
        { timeout: ESPERA_MS }
      )
    ).toBeInTheDocument();

    expect(
      await screen.findByRole(
        "heading",
        { name: "Camila Soto" },
        { timeout: ESPERA_MS }
      )
    ).toBeInTheDocument();
  }, ESPERA_MS);

  it("debería mostrar el error 404 y permitir reintentar", async () => {
    const usuario = userEvent.setup();
    renderizar(<App />, { initialEntries: ["/"] });

    await screen.findByRole(
      "heading",
      { name: "Cien años de soledad" },
      { timeout: ESPERA_MS }
    );

    await usuario.click(screen.getByRole("button", { name: "Simular 404" }));

    expect(
      await screen.findByRole("alert", {}, { timeout: ESPERA_MS })
    ).toHaveTextContent("Recurso de libros no encontrado");

    await usuario.click(screen.getByRole("button", { name: "Reintentar" }));

    expect(
      await screen.findByRole(
        "heading",
        { name: "Cien años de soledad" },
        { timeout: ESPERA_MS }
      )
    ).toBeInTheDocument();
  }, ESPERA_MS);

  it("debería mostrar el error 500", async () => {
    const usuario = userEvent.setup();
    renderizar(<App />, { initialEntries: ["/"] });

    await screen.findByRole(
      "heading",
      { name: "Cien años de soledad" },
      { timeout: ESPERA_MS }
    );

    await usuario.click(screen.getByRole("button", { name: "Simular 500" }));

    expect(
      await screen.findByRole("alert", {}, { timeout: ESPERA_MS })
    ).toHaveTextContent("Error interno del servidor");
  }, ESPERA_MS);

  it("debería mostrar un error de conexión cuando fetch falla con TypeError", async () => {
    server.use(http.get("/api/libros", () => HttpResponse.error()));

    renderizar(<App />, { initialEntries: ["/"] });

    expect(
      await screen.findByRole("alert", {}, { timeout: ESPERA_MS })
    ).toHaveTextContent(
      "Ocurrió un error de conexión, por favor intente nuevamente."
    );
  }, ESPERA_MS);

  it("debería abortar la petición inicial al desmontar el componente", async () => {
    const espiaFetch = jest.spyOn(globalThis, "fetch");

    const { unmount } = renderizar(<App />, {
      initialEntries: ["/"],
    });

    await waitFor(() => {
      expect(espiaFetch).toHaveBeenCalled();
    });

    const [, opciones] = espiaFetch.mock.calls[0];
    expect(opciones.signal).toBeInstanceOf(AbortSignal);
    expect(opciones.signal.aborted).toBe(false);

    unmount();

    expect(opciones.signal.aborted).toBe(true);
    espiaFetch.mockRestore();
  });

  it("debería mostrar la página no encontrada para una ruta desconocida", async () => {
    const usuario = userEvent.setup();
    renderizar(<App />, { initialEntries: ["/ruta-inexistente"] });

    expect(
      screen.getByRole("heading", { name: "Página no encontrada" })
    ).toBeInTheDocument();

    await usuario.click(
      screen.getByRole("link", { name: "Volver al catálogo" })
    );

    expect(
      await screen.findByRole(
        "heading",
        { name: "Catálogo de Libros por Género" },
        { timeout: ESPERA_MS }
      )
    ).toBeInTheDocument();
  }, ESPERA_MS);
});