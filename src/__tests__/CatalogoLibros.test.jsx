import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import CatalogoLibros from "../pages/CatalogoLibros";
import { renderizar } from "../pruebas/render";

const librosDePrueba = [
  {
    id: 1,
    titulo: "Cien años de soledad",
    autor: "Gabriel García Márquez",
    isbn: "978-0307474728",
    genero: "Realismo mágico",
    copiasTotales: 4,
    copiasPrestadas: 1,
    copiasDisponibles: 3,
    usuariosConPrestamo: [
      {
        prestamoId: "p-101",
        usuarioId: 1,
        nombreUsuario: "Camila Soto",
        fechaPrestamo: "2026-11-25",
        fechaDevolucion: "2026-12-16",
      },
    ],
  },
  {
    id: 2,
    titulo: "Dune",
    autor: "Frank Herbert",
    isbn: "978-0441172719",
    genero: "Ciencia ficción",
    copiasTotales: 2,
    copiasPrestadas: 0,
    copiasDisponibles: 2,
    usuariosConPrestamo: [],
  },
];

function renderizarCatalogo(props = {}) {
  const onSeleccionarGenero = jest.fn();
  const onRecargar = jest.fn();

  const utilidades = renderizar(
    <CatalogoLibros
      libros={[]}
      generos={["Realismo mágico", "Ciencia ficción"]}
      generoSeleccionado="Todos"
      onSeleccionarGenero={onSeleccionarGenero}
      onRecargar={onRecargar}
      cargando={false}
      error=""
      {...props}
    />
  );

  return {
    ...utilidades,
    onSeleccionarGenero,
    onRecargar,
  };
}

describe("CatalogoLibros", () => {
  it("debería mostrar el estado de carga y deshabilitar los botones", () => {
    renderizarCatalogo({ cargando: true });

    expect(screen.getByRole("status")).toHaveTextContent(
      "Cargando catálogo de libros..."
    );
    expect(screen.getByRole("button", { name: "Actualizar" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Simular 404" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Simular 500" })).toBeDisabled();
  });

  it("debería mostrar los libros con copias, préstamos activos y enlace al detalle", () => {
    renderizarCatalogo({ libros: librosDePrueba });

    expect(
      screen.getByRole("heading", { name: "Cien años de soledad" })
    ).toBeInTheDocument();
    expect(screen.getByText(/Gabriel García Márquez/)).toBeInTheDocument();
    expect(screen.getByText(/978-0307474728/)).toBeInTheDocument();
    expect(screen.getByText("Camila Soto")).toBeInTheDocument();
    expect(
      screen.getByText("Sin copias prestadas actualmente.")
    ).toBeInTheDocument();

    const enlaces = screen.getAllByRole("link", { name: "Ver detalle (GraphQL)" });
    expect(enlaces[0]).toHaveAttribute("href", "/libros/1");
    expect(enlaces[1]).toHaveAttribute("href", "/libros/2");
  });

  it("debería limitar a máximo 10 libros al filtrar por un género", () => {
    const doceLibros = Array.from({ length: 12 }, (_, i) => ({
      id: i + 1,
      titulo: `Libro Ciencia Ficción ${i + 1}`,
      autor: `Autor ${i + 1}`,
      isbn: `978-00000000${i + 1}`,
      genero: "Ciencia ficción",
      copiasTotales: 2,
      copiasPrestadas: 0,
      copiasDisponibles: 2,
      usuariosConPrestamo: [],
    }));

    renderizarCatalogo({
      libros: doceLibros,
      generoSeleccionado: "Ciencia ficción",
    });

    expect(screen.getAllByRole("article")).toHaveLength(10);
  });

  it("debería mostrar el estado vacío cuando no hay libros", () => {
    renderizarCatalogo();

    expect(
      screen.getByText("No hay libros disponibles para el género seleccionado.")
    ).toBeInTheDocument();
  });

  it("debería mostrar el error y reintentar al hacer clic", async () => {
    const usuario = userEvent.setup();
    const { onRecargar } = renderizarCatalogo({
      error: "Recurso de libros no encontrado",
    });

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Recurso de libros no encontrado"
    );

    await usuario.click(screen.getByRole("button", { name: "Reintentar" }));

    expect(onRecargar).toHaveBeenCalledWith("Todos", "");
  });

  it("debería invocar onSeleccionarGenero y onRecargar según corresponda", async () => {
    const usuario = userEvent.setup();
    const { onSeleccionarGenero, onRecargar } = renderizarCatalogo();

    await usuario.selectOptions(
      screen.getByRole("combobox", { name: /filtrar por género/i }),
      "Ciencia ficción"
    );
    expect(onSeleccionarGenero).toHaveBeenCalledWith("Ciencia ficción");

    await usuario.click(screen.getByRole("button", { name: "Actualizar" }));
    await usuario.click(screen.getByRole("button", { name: "Simular 404" }));
    await usuario.click(screen.getByRole("button", { name: "Simular 500" }));

    expect(onRecargar).toHaveBeenNthCalledWith(1, "Todos", "");
    expect(onRecargar).toHaveBeenNthCalledWith(2, "Todos", "404");
    expect(onRecargar).toHaveBeenNthCalledWith(3, "Todos", "500");
  });
});