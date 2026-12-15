export const MAX_LIBROS_POR_GENERO = 10;

/**
 * Devuelve como máximo `max` libros por cada género, respetando el orden original.
 * Es la única implementación de la regla "máximo 10 libros por género".
 */
export function limitarPorGenero(libros = [], max = MAX_LIBROS_POR_GENERO) {
  const contador = {};
  return libros.filter((libro) => {
    contador[libro.genero] = (contador[libro.genero] ?? 0) + 1;
    return contador[libro.genero] <= max;
  });
}
