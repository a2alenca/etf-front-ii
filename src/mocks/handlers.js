import { delay, graphql, http, HttpResponse } from 'msw';
import { GRAPHQL_ENDPOINT } from '../graphql/endpoint';
import { limitarPorGenero } from '../utils/limitarPorGenero';

const usuarios = [
  {
    id: 1,
    nombre: 'Camila Soto',
    correo: 'camila.soto@lecturas.cl',
  },
  {
    id: 2,
    nombre: 'Matías Rojas',
    correo: 'matias.rojas@lecturas.cl',
  },
  {
    id: 3,
    nombre: 'Valentina Pérez',
    correo: 'valentina.perez@lecturas.cl',
  },
  {
    id: 4,
    nombre: 'Diego Muñoz',
    correo: 'diego.munoz@lecturas.cl',
  },
];

// Préstamos vigentes: relacionan libroId <-> usuarioId con fechas de préstamo y devolución
const prestamosActivos = [
  {
    id: 'p-101',
    libroId: 1,
    usuarioId: 1,
    fechaPrestamo: '2026-11-25',
    fechaDevolucion: '2026-12-16',
  },
  {
    id: 'p-102',
    libroId: 1,
    usuarioId: 2,
    fechaPrestamo: '2026-12-01',
    fechaDevolucion: '2026-12-22',
  },
  {
    id: 'p-103',
    libroId: 2,
    usuarioId: 3,
    fechaPrestamo: '2026-11-28',
    fechaDevolucion: '2026-12-19',
  },
  {
    id: 'p-104',
    libroId: 4,
    usuarioId: 1,
    fechaPrestamo: '2026-12-03',
    fechaDevolucion: '2026-12-24',
  },
  {
    id: 'p-105',
    libroId: 5,
    usuarioId: 4,
    fechaPrestamo: '2026-11-20',
    fechaDevolucion: '2026-12-15',
  },
];

// Incluye >10 libros en un mismo género para probar fácilmente el tope de 10 por género
const libros = [
  {
    id: 1,
    titulo: 'Cien años de soledad',
    autor: 'Gabriel García Márquez',
    isbn: '978-0307474728',
    genero: 'Realismo mágico',
    copiasTotales: 4,
  },
  {
    id: 2,
    titulo: 'La casa de los espíritus',
    autor: 'Isabel Allende',
    isbn: '978-1501117015',
    genero: 'Realismo mágico',
    copiasTotales: 3,
  },
  {
    id: 3,
    titulo: 'Pedro Páramo',
    autor: 'Juan Rulfo',
    isbn: '978-8437604182',
    genero: 'Realismo mágico',
    copiasTotales: 2,
  },
  {
    id: 4,
    titulo: 'Dune',
    autor: 'Frank Herbert',
    isbn: '978-0441172719',
    genero: 'Ciencia ficción',
    copiasTotales: 3,
  },
  {
    id: 5,
    titulo: 'Fahrenheit 451',
    autor: 'Ray Bradbury',
    isbn: '978-1451673319',
    genero: 'Ciencia ficción',
    copiasTotales: 3,
  },
  // Libros extra de Ciencia ficción para validar el límite máximo de 10 por género
  ...Array.from({ length: 10 }, (_, idx) => {
    const num = idx + 6;
    return {
      id: num,
      titulo: `Relato Futurista ${num}`,
      autor: `Autor Sci-Fi ${num}`,
      isbn: `978-0000000${String(num).padStart(3, '0')}`,
      genero: 'Ciencia ficción',
      copiasTotales: 2,
    };
  }),
  {
    id: 16,
    titulo: 'El nombre de la rosa',
    autor: 'Umberto Eco',
    isbn: '978-0156001311',
    genero: 'Misterio',
    copiasTotales: 2,
  },
  {
    id: 17,
    titulo: 'Crimen y castigo',
    autor: 'Fiódor Dostoyevski',
    isbn: '978-0486415871',
    genero: 'Clásico',
    copiasTotales: 3,
  },
];

function enriquecerLibro(libro) {
  const prestamosDelLibro = prestamosActivos
    .filter((p) => p.libroId === libro.id)
    .map((p) => {
      const usuario = usuarios.find((u) => u.id === p.usuarioId);
      return {
        prestamoId: p.id,
        usuarioId: usuario?.id ?? p.usuarioId,
        nombreUsuario: usuario?.nombre ?? 'Usuario desconocido',
        fechaPrestamo: p.fechaPrestamo,
        fechaDevolucion: p.fechaDevolucion,
      };
    });

  const copiasPrestadas = prestamosDelLibro.length;
  const copiasDisponibles = Math.max(0, libro.copiasTotales - copiasPrestadas);

  return {
    ...libro,
    copiasPrestadas,
    copiasDisponibles,
    usuariosConPrestamo: prestamosDelLibro,
  };
}

function enriquecerUsuario(usuario) {
  const librosPrestados = prestamosActivos
    .filter((p) => p.usuarioId === usuario.id)
    .map((p) => {
      const libro = libros.find((l) => l.id === p.libroId);
      return {
        prestamoId: p.id,
        libroId: libro?.id ?? p.libroId,
        titulo: libro?.titulo ?? 'Libro no encontrado',
        autor: libro?.autor ?? 'Autor desconocido',
        isbn: libro?.isbn ?? 'N/A',
        fechaPrestamo: p.fechaPrestamo,
        fechaDevolucion: p.fechaDevolucion,
      };
    });

  return {
    ...usuario,
    librosPrestados,
  };
}

const apiGraphql = graphql.link(GRAPHQL_ENDPOINT);

export const handlers = [
  // REST: Listar libros con filtro opcional por género y límite máximo de 10 por género
  http.get('/api/libros', async ({ request }) => {
    await delay(600);

    const url = new URL(request.url);
    const error = url.searchParams.get('error');
    const genero = url.searchParams.get('genero');

    if (error === '404') {
      return HttpResponse.json(
        { mensaje: 'El recurso de libros no fue encontrado' },
        { status: 404 }
      );
    }

    if (error === '500') {
      return HttpResponse.json(
        { mensaje: 'Error interno del servidor' },
        { status: 500 }
      );
    }

    let filtrados = libros.map(enriquecerLibro);

    if (genero && genero !== 'Todos') {
      filtrados = filtrados
        .filter((item) => item.genero.toLowerCase() === genero.toLowerCase());
    }

    // Regla de negocio: máximo 10 libros por género, con o sin filtro.
    filtrados = limitarPorGenero(filtrados);

    const generosDisponibles = [...new Set(libros.map((item) => item.genero))];

    return HttpResponse.json({
      libros: filtrados,
      generos: generosDisponibles,
    });
  }),

  // REST: Listar usuarios con los libros que tienen en préstamo
  http.get('/api/usuarios', async ({ request }) => {
    await delay(600);

    const url = new URL(request.url);
    const error = url.searchParams.get('error');

    if (error === '500') {
      return HttpResponse.json(
        { mensaje: 'Error al consultar préstamos de usuarios' },
        { status: 500 }
      );
    }

    return HttpResponse.json(usuarios.map(enriquecerUsuario));
  }),

  // GraphQL: Obtener detalle de un libro y/o préstamos activos asociados
  apiGraphql.query('ObtenerDetalleLibro', async ({ variables }) => {
    await delay(600);

    if (variables?.simularError) {
      return HttpResponse.json({
        errors: [
          {
            message: 'No fue posible obtener el detalle del libro.',
          },
        ],
      });
    }

    const libroId = Number(variables?.id);
    const libro = libros.find((item) => item.id === libroId);

    if (!libro) {
      return HttpResponse.json({
        data: {
          libro: null,
        },
      });
    }

    return HttpResponse.json({
      data: {
        libro: enriquecerLibro(libro),
      },
    });
  }),
];