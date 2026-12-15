import { screen } from "@testing-library/react";
import Inicio from "../pages/Inicio";
import PaginaNoEncontrada from "../pages/PaginaNoEncontrada";
import { renderizar } from "../pruebas/render";

describe("Inicio", () => {
  it("debería mostrar el contenido y los enlaces a catálogo y usuarios", () => {
    renderizar(<Inicio />);

    expect(
      screen.getByRole("heading", {
        name: "Consulta de Libros, Géneros y Préstamos",
      })
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        /Explora el catálogo por género literario \(hasta 10 libros por género\)/i
      )
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Ver catálogo por género" })
    ).toHaveAttribute("href", "/");
    expect(
      screen.getByRole("link", { name: "Ver usuarios y préstamos" })
    ).toHaveAttribute("href", "/usuarios");
  });
});

describe("PaginaNoEncontrada", () => {
  it("debería mostrar el mensaje y el enlace para volver al catálogo", () => {
    renderizar(<PaginaNoEncontrada />);

    expect(
      screen.getByRole("heading", { name: "Página no encontrada" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Volver al catálogo" })
    ).toHaveAttribute("href", "/");
  });
});