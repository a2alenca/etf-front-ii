import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { obtenerLibros, obtenerUsuarios } from "../api/biblioteca";

export const cargarDatosBibliotecaThunk = createAsyncThunk(
  "biblioteca/cargarDatos",
  async (
    { genero = "Todos", tipoError = "" } = {},
    { signal, rejectWithValue }
  ) => {
    try {
      const [resLibros, resUsuarios] = await Promise.all([
        obtenerLibros(genero, tipoError, signal),
        obtenerUsuarios(tipoError, signal),
      ]);

      return {
        libros: resLibros.libros,
        generos: resLibros.generos,
        usuarios: resUsuarios,
        generoSeleccionado: genero,
      };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const bibliotecaSlice = createSlice({
  name: "biblioteca",
  initialState: {
    libros: [],
    generos: [],
    generoSeleccionado: "Todos",
    usuarios: [],
    cargando: true,
    error: "",
  },
  reducers: {
    establecerGenero: (state, action) => {
      state.generoSeleccionado = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(cargarDatosBibliotecaThunk.pending, (state) => {
        state.cargando = true;
        state.error = "";
      })
      .addCase(cargarDatosBibliotecaThunk.fulfilled, (state, action) => {
        state.cargando = false;
        state.error = "";
        state.libros = action.payload.libros;
        state.generos = action.payload.generos;
        state.usuarios = action.payload.usuarios;
        state.generoSeleccionado = action.payload.generoSeleccionado;
      })
      .addCase(cargarDatosBibliotecaThunk.rejected, (state, action) => {
        state.cargando = false;
        if (action.meta?.aborted) {
          return;
        }
        state.error =
          action.payload || action.error.message || "Error al cargar datos.";
      });
  },
});

export const { establecerGenero } = bibliotecaSlice.actions;
export default bibliotecaSlice.reducer;