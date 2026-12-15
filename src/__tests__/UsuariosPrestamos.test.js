import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import UsuariosPrestamos from "../pages/UsuariosPrestamos";
import { renderizar } from "../pruebas/render";

const usuariosEjemplo = [
  {
    id: 1,
    nombre: "Camila Soto",
    correo: "camila.soto@lecturas.cl",
    librosPrestados: [
      {
        prestamoId: "p-101",
        libroId: 1,
        titulo: "Cien años de soledad",
        autor: "Gabriel García Márquez",
        isbn: "978-0307474728",
        fechaPrestamo: "2026-11-25",
        fechaDevolucion: "2026-12-16",
      },
    ],
  },
  {
    id: 2,
    nombre: "Diego Muñoz",
    correo: "",
    librosPrestados: [],
  },
];

describe("UsuariosPrestamos", () => {
  it("debería mostrar el estado de carga", () => {
    renderizar(<UsuariosPrestamos usuarios={[]} cargando error="" />);

    expect(screen.getByRole("status")).toHaveTextContent(
      "Cargando usuarios y préstamos..."
    );
  });

  it("debería mostrar el error y permitir reintentar", async () => {
    const usuario = userEvent.setup();
    const onRecargar = jest.fn();

    renderizar(
      <UsuariosPrestamos
        usuarios={[]}
        cargando={false}
        error="Error al consultar préstamos de usuarios"
        onRecargar={onRecargar}
      />
    );

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Error al consultar préstamos de usuarios"
    );

    await usuario.click(screen.getByRole("button", { name: "Reintentar" }));
    expect(onRecargar).toHaveBeenCalledWith("Todos", "");
  });

  it("debería mostrar un mensaje cuando no hay usuarios", () => {
    renderizar(
      <UsuariosPrestamos usuarios={[]} cargando={false} error="" />
    );

    expect(
      screen.getByText("No hay usuarios registrados para mostrar.")
    ).toBeInTheDocument();
  });

  it("debería listar usuarios con préstamos y lectores sin préstamos activos", () => {
    renderizar(
      <UsuariosPrestamos
        usuarios={usuariosEjemplo}
        cargando={false}
        error=""
      />
    );

    expect(
      screen.getByRole("heading", { name: "Camila Soto" })
    ).toBeInTheDocument();
    expect(screen.getByText("Cien años de soledad")).toBeInTheDocument();
    expect(screen.getByText(/Gabriel García Márquez/)).toBeInTheDocument();
    expect(screen.getByText(/978-0307474728/)).toBeInTheDocument();

    expect(
      screen.getByRole("heading", { name: "Diego Muñoz" })
    ).toBeInTheDocument();
    expect(
      screen.getByText("Este usuario no tiene libros prestados actualmente.")
    ).toBeInTheDocument();
  });
});