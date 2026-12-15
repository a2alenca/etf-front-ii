# Lecturas para Todos

Aplicación web para la gestión y consulta de catálogo de libros, copias disponibles y préstamos de usuarios. Utiliza integración REST y GraphQL simuladas con MSW, sin necesidad de un backend real.

**Autor:** Camilo Alejandro Alarcón Araya  
**Asignatura:** Desarrollo Frontend II (PFY2202)  

## Funcionalidades

- Catálogo de libros filtrable por género literario (máximo 10 por género) con copias prestadas, disponibles y lectores activos.
- Vista de usuarios con sus libros prestados y fechas de préstamo y devolución.
- Detalle individual de cada libro consultado mediante GraphQL.
- Manejo de estados de carga, error (REST 404/500 y GraphQL) y rutas no encontradas (404).

## Tecnologías

- React + Vite
- React Router + Redux Toolkit
- Tailwind CSS
- Apollo Client + MSW
- Jest + React Testing Library + Cypress

## Instalación y ejecución

```bash
npm install             # Instalar dependencias
npm run dev             # Levantar servidor local (http://localhost:5173)
npm run build           # Compilar proyecto
npm run test:coverage   # Ejecutar pruebas unitarias con cobertura
npm run cy:run:servidor # Ejecutar pruebas E2E con Cypress

## Cobertura de pruebas

```bash
npm run test:coverage   # Unitarias (Jest + RTL). Reporte en coverage/
npm run cy:cov          # E2E (Cypress) con cobertura. Reporte en coverage-e2e/
```

La cobertura E2E se mide instrumentando el código con `vite-plugin-istanbul`
(solo cuando `VITE_COVERAGE=true`) y recolectándola con `@cypress/code-coverage`..

