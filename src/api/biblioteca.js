export async function obtenerLibros(genero = "", tipoError = "", signal) {
  const params = new URLSearchParams();
  if (genero && genero !== "Todos") {
    params.set("genero", genero);
  }
  if (tipoError) {
    params.set("error", tipoError);
  }

  const query = params.toString();
  const endpoint = query ? `/api/libros?${query}` : `/api/libros`;

  try {
    const respuesta = await fetch(endpoint, { signal });

    if (!respuesta.ok) {
      if (respuesta.status === 404) {
        throw new Error("Recurso de libros no encontrado");
      }
      if (respuesta.status === 500) {
        throw new Error("Error interno del servidor");
      }
    }

    const data = await respuesta.json();
    const lista = Array.isArray(data) ? data : data.libros ?? [];

    return {
      libros: lista,
      generos: data.generos ?? [],
    };
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(
        "Ocurrió un error de conexión, por favor intente nuevamente.",
        { cause: error }
      );
    }
    throw error;
  }
}

export async function obtenerUsuarios(tipoError = "", signal) {
  const endpoint = tipoError
    ? `/api/usuarios?error=${tipoError}`
    : `/api/usuarios`;

  try {
    const respuesta = await fetch(endpoint, { signal });

    if (!respuesta.ok) {
      if (respuesta.status === 404) {
        throw new Error("Recurso de usuarios no encontrado");
      }
      if (respuesta.status === 500) {
        throw new Error("Error interno del servidor");
      }
    }

    return await respuesta.json();
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(
        "Ocurrió un error de conexión, por favor intente nuevamente.",
        { cause: error }
      );
    }
    throw error;
  }
}
