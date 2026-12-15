import { useCallback, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { NavLink, Route, Routes } from "react-router";
import CatalogoLibros from "./pages/CatalogoLibros";
import DetalleLibro from "./pages/DetalleLibro";
import UsuariosPrestamos from "./pages/UsuariosPrestamos";
import PaginaNoEncontrada from "./pages/PaginaNoEncontrada";
import {
  cargarDatosBibliotecaThunk,
  establecerGenero,
} from "./store/bibliotecaSlice";

const claseNavLink = ({ isActive }) =>
  [
    "border-b-2 py-1 text-sm tracking-wide transition-colors",
    isActive
      ? "border-white font-medium text-white"
      : "border-transparent text-neutral-400 hover:text-neutral-200",
  ].join(" ");

export default function App() {
  const dispatch = useDispatch();
  const {
    libros,
    generos,
    generoSeleccionado,
    usuarios,
    cargando,
    error,
  } = useSelector((state) => state.biblioteca);

  const cargarDatosBiblioteca = useCallback(
    (genero = generoSeleccionado, tipoError = "") => {
      return dispatch(cargarDatosBibliotecaThunk({ genero, tipoError }));
    },
    [dispatch, generoSeleccionado]
  );

  const seleccionarGenero = useCallback(
    (nuevoGenero) => {
      dispatch(establecerGenero(nuevoGenero));
      dispatch(cargarDatosBibliotecaThunk({ genero: nuevoGenero, tipoError: "" }));
    },
    [dispatch]
  );

  useEffect(() => {
    const promesa = dispatch(
      cargarDatosBibliotecaThunk({ genero: "Todos", tipoError: "" })
    );
    return () => {
      promesa.abort();
    };
  }, [dispatch]);

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 antialiased">
      <header className="border-b border-neutral-800 bg-neutral-950">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3.5">
          <nav aria-label="Navegación principal" className="flex items-center gap-6">
            <NavLink to="/" end className={claseNavLink}>
              Catálogo
            </NavLink>
            <NavLink to="/usuarios" className={claseNavLink}>
              Usuarios y préstamos
            </NavLink>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-8">
        <Routes>
          <Route
            path="/"
            element={
              <CatalogoLibros
                libros={libros}
                generos={generos}
                generoSeleccionado={generoSeleccionado}
                onSeleccionarGenero={seleccionarGenero}
                onRecargar={cargarDatosBiblioteca}
                cargando={cargando}
                error={error}
              />
            }
          />
          <Route path="/libros/:id" element={<DetalleLibro />} />
          <Route
            path="/usuarios"
            element={
              <UsuariosPrestamos
                usuarios={usuarios}
                cargando={cargando}
                error={error}
                onRecargar={() => cargarDatosBiblioteca(generoSeleccionado, "")}
              />
            }
          />
          <Route path="*" element={<PaginaNoEncontrada />} />
        </Routes>
      </main>
    </div>
  );
}