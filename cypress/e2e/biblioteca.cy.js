describe("Biblioteca Lecturas para Todos", () => {
  it("debería cargar el catálogo REST, verificar MSW y filtrar por género con máximo 10 libros", () => {
    cy.visit("/");

    cy.contains("h1", "Catálogo de Libros por Género").should("be.visible");
    cy.contains("Cargando catálogo de libros...").should("not.exist");

    // Verifica que el service worker de MSW quedó registrado en el navegador.
    cy.window().then((ventana) => {
      return ventana.navigator.serviceWorker
        .getRegistrations()
        .then((registros) => {
          expect(registros.length).to.be.greaterThan(0);
        });
    });

    cy.contains("h2", "Cien años de soledad").should("be.visible");
    cy.contains("Camila Soto").should("be.visible");

    // Filtra por "Ciencia ficción" (en los mocks hay más de 10 para validar el tope de 10)
    cy.get("#filtro-genero").select("Ciencia ficción");
    cy.contains("Cargando catálogo de libros...").should("not.exist");

    cy.get("article").should("have.length.at.most", 10);
    cy.contains("h2", "Dune").should("be.visible");
    cy.contains("Copias prestadas:").should("be.visible");
    cy.contains("Copias disponibles:").should("be.visible");
  });

  it("debería navegar a Usuarios y préstamos y mostrar libros, ISBN y fechas", () => {
    cy.visit("/");
    cy.contains("Cargando catálogo de libros...").should("not.exist");

    cy.contains("a", "Usuarios y préstamos").click();
    cy.location("pathname").should("eq", "/usuarios");
    cy.contains("h1", "Usuarios y Libros Prestados").should("be.visible");
    cy.contains("Cargando usuarios y préstamos...").should("not.exist");

    cy.contains("h2", "Camila Soto").should("be.visible");
    cy.contains("Cien años de soledad").should("be.visible");
    cy.contains("978-0307474728").should("be.visible");
    cy.contains("2026-11-25").should("be.visible");
    cy.contains("2026-12-16").should("be.visible");
  });

  it("debería manejar los errores REST 404 y 500 y recuperar el listado", () => {
    cy.visit("/");
    cy.contains("Cargando catálogo de libros...").should("not.exist");

    cy.contains("button", "Simular 404").click();
    cy.contains('[role="alert"]', "Recurso de libros no encontrado").should(
      "be.visible"
    );
    cy.contains("button", "Reintentar").click();
    cy.contains('[role="alert"]').should("not.exist");
    cy.contains("h2", "Cien años de soledad").should("be.visible");

    cy.contains("button", "Simular 500").click();
    cy.contains('[role="alert"]', "Error interno del servidor").should(
      "be.visible"
    );
    cy.contains("button", "Reintentar").click();
    cy.contains('[role="alert"]').should("not.exist");
    cy.contains("h2", "Cien años de soledad").should("be.visible");
  });

  it("debería abrir el detalle GraphQL con copias y usuarios con préstamos activos", () => {
    cy.visit("/");
    cy.contains("Cargando catálogo de libros...").should("not.exist");

    cy.contains("article", "Cien años de soledad").within(() => {
      cy.contains("a", "Ver detalle (GraphQL)").click();
    });

    cy.location("pathname").should("eq", "/libros/1");
    cy.contains("h1", "Detalle del Libro").should("be.visible");
    cy.contains("Cargando detalle del libro...").should("not.exist");
    cy.contains("h2", "Cien años de soledad").should("be.visible");
    cy.contains("Gabriel García Márquez").should("be.visible");
    cy.contains("978-0307474728").should("be.visible");
    cy.contains("Camila Soto").should("be.visible");
    cy.contains("Matías Rojas").should("be.visible");
  });

  it("debería manejar el error GraphQL, recuperarse, mostrar libro inexistente y 404", () => {
    cy.visit("/libros/1");
    cy.contains("Cargando detalle del libro...").should("not.exist");
    cy.contains("h2", "Cien años de soledad").should("be.visible");

    cy.contains("button", "Simular error GraphQL").click();
    cy.contains(
      '[role="alert"]',
      "No fue posible obtener el detalle del libro."
    ).should("be.visible");

    cy.contains("button", "Desactivar error simulado").click();
    cy.contains('[role="alert"]').should("not.exist");
    cy.contains("Cargando detalle del libro...").should("not.exist");
    cy.contains("h2", "Cien años de soledad").should("be.visible");

    cy.visit("/libros/999");
    cy.contains("Cargando detalle del libro...").should("not.exist");
    cy.contains('[role="alert"]', "identificador 999").should("be.visible");

    cy.visit("/ruta-inexistente");
    cy.contains("h1", "Página no encontrada").should("be.visible");
    cy.contains("a", "Volver al catálogo").click();

    cy.location("pathname").should("eq", "/");
    cy.contains("h1", "Catálogo de Libros por Género").should("be.visible");
  });
});