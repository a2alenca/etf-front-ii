import { http, HttpResponse } from "msw";
import { server } from "../mocks/server";
import { obtenerLibros, obtenerUsuarios } from "../api/biblioteca";
import { ESPERA_MS } from "../pruebas/render";

describe("Servicios REST de biblioteca (obtenerLibros y obtenerUsuarios)", () => {
  it("debería devolver el listado de libros cuando la respuesta es exitosa", async () => {
    const { libros, generos } = await obtenerLibros();

    expect(Array.isArray(libros)).toBe(true);
    expect(libros.length).toBeGreaterThan(0);
    expect(generos).toContain("Realismo mágico");
    expect(libros[0]).toMatchObject({
      id: 1,
      titulo: "Cien años de soledad",
      autor: "Gabriel García Márquez",
      isbn: "978-0307474728",
    });
  }, ESPERA_MS);

  it("debería limitar a 10 libros por género también sin filtrar", async () => {
    const { libros } = await obtenerLibros();
    const porGenero = libros.reduce((acc, l) => {
      acc[l.genero] = (acc[l.genero] ?? 0) + 1;
      return acc;
    }, {});

    Object.values(porGenero).forEach((cantidad) => {
      expect(cantidad).toBeLessThanOrEqual(10);
    });
  }, ESPERA_MS);

  it("debería filtrar por género y limitar como máximo a 10 libros", async () => {
    const { libros } = await obtenerLibros("Ciencia ficción");

    expect(libros.length).toBeGreaterThan(0);
    expect(libros.length).toBeLessThanOrEqual(10);
    libros.forEach((libro) => {
      expect(libro.genero).toBe("Ciencia ficción");
    });
  }, ESPERA_MS);

  it("debería devolver el listado de usuarios con sus libros prestados", async () => {
    const usuarios = await obtenerUsuarios();

    expect(Array.isArray(usuarios)).toBe(true);
    expect(usuarios.length).toBeGreaterThan(0);
    expect(usuarios[0]).toHaveProperty("nombre");
    expect(usuarios[0]).toHaveProperty("librosPrestados");
  }, ESPERA_MS);

  it("debería lanzar el error de recurso no encontrado para HTTP 404", async () => {
    await expect(obtenerLibros("", "404")).rejects.toThrow(
      "Recurso de libros no encontrado"
    );
  }, ESPERA_MS);

  it("debería lanzar el error interno del servidor para HTTP 500", async () => {
    await expect(obtenerLibros("", "500")).rejects.toThrow(
      "Error interno del servidor"
    );
    await expect(obtenerUsuarios("500")).rejects.toThrow(
      "Error interno del servidor"
    );
  }, ESPERA_MS);

  it("debería transformar un TypeError de red en un mensaje de conexión", async () => {
    server.use(
      http.get("/api/libros", () => {
        return HttpResponse.error();
      })
    );

    await expect(obtenerLibros()).rejects.toThrow(
      "Ocurrió un error de conexión, por favor intente nuevamente."
    );
  }, ESPERA_MS);

  it("debería devolver el JSON de otros códigos HTTP no contemplados", async () => {
    server.use(
      http.get("/api/libros", () => {
        return HttpResponse.json(
          { mensaje: "Código no contemplado" },
          { status: 418 }
        );
      })
    );

    const respuesta = await obtenerLibros();

    expect(respuesta).toEqual({
      libros: [],
      generos: [],
    });
  }, ESPERA_MS);

  it("debería propagar el AbortError cuando la petición se cancela", async () => {
    const controlador = new AbortController();
    controlador.abort();

    await expect(
      obtenerLibros("", "", controlador.signal)
    ).rejects.toMatchObject({ name: "AbortError" });
  }, ESPERA_MS);
});