import { apolloClient } from "../client";
import { OBTENER_DETALLE_LIBRO } from "../operaciones";

describe("graphql/client", () => {
  it("debería exponer un cliente Apollo capaz de consultar el detalle", async () => {
    expect(apolloClient.cache).toBeDefined();

    const resultado = await apolloClient.query({
      query: OBTENER_DETALLE_LIBRO,
      variables: { id: "1", simularError: false },
      fetchPolicy: "no-cache",
    });

    expect(resultado.data).toBeDefined();
    expect(resultado.data.libro).toMatchObject({
      id: 1,
      titulo: "Cien años de soledad",
      autor: "Gabriel García Márquez",
      isbn: "978-0307474728",
      genero: "Realismo mágico",
      copiasTotales: 4,
      copiasPrestadas: 2,
      copiasDisponibles: 2,
    });
    expect(resultado.data.libro.usuariosConPrestamo).toHaveLength(2);
  });
});

describe("graphql/operaciones", () => {
  it("debería definir la operación y los campos esperados", () => {
    const definicion = OBTENER_DETALLE_LIBRO.definitions[0];

    expect(definicion.name.value).toBe("ObtenerDetalleLibro");

    const variablesEsperadas = definicion.variableDefinitions.map(
      (v) => v.variable.name.value
    );
    expect(variablesEsperadas).toEqual(
      expect.arrayContaining(["id", "simularError"])
    );

    const campoLibro = definicion.selectionSet.selections.find(
      (sel) => sel.name.value === "libro"
    );
    expect(campoLibro).toBeDefined();

    const camposEscalar = campoLibro.selectionSet.selections
      .filter((campo) => !campo.selectionSet)
      .map((campo) => campo.name.value);

    expect(camposEscalar).toEqual(
      expect.arrayContaining([
        "id",
        "titulo",
        "autor",
        "isbn",
        "genero",
        "copiasTotales",
        "copiasPrestadas",
        "copiasDisponibles",
      ])
    );

    const campoPrestamos = campoLibro.selectionSet.selections.find(
      (sel) => sel.name.value === "usuariosConPrestamo"
    );
    expect(campoPrestamos).toBeDefined();

    const camposPrestamo = campoPrestamos.selectionSet.selections.map(
      (campo) => campo.name.value
    );
    expect(camposPrestamo).toEqual(
      expect.arrayContaining([
        "prestamoId",
        "usuarioId",
        "nombreUsuario",
        "fechaPrestamo",
        "fechaDevolucion",
      ])
    );
  });
});