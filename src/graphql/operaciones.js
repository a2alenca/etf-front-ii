import { gql } from "@apollo/client";

export const OBTENER_DETALLE_LIBRO = gql`
  query ObtenerDetalleLibro($id: ID!, $simularError: Boolean = false) {
    libro(id: $id, simularError: $simularError) {
      id
      titulo
      autor
      isbn
      genero
      copiasTotales
      copiasPrestadas
      copiasDisponibles
      usuariosConPrestamo {
        prestamoId
        usuarioId
        nombreUsuario
        fechaPrestamo
        fechaDevolucion
      }
    }
  }
`;