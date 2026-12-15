import { configureStore } from "@reduxjs/toolkit";
import bibliotecaReducer from "./bibliotecaSlice";

export function crearStoreBiblioteca(preloadedState) {
  return configureStore({
    reducer: {
      biblioteca: bibliotecaReducer,
    },
    preloadedState,
  });
}

export const store = crearStoreBiblioteca();