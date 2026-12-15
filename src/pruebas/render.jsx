import { ApolloClient, HttpLink, InMemoryCache } from "@apollo/client";
import { ApolloProvider } from "@apollo/client/react";
import { render } from "@testing-library/react";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router";
import { GRAPHQL_ENDPOINT } from "../graphql/endpoint";
import { crearStoreBiblioteca } from "../store";

export const ESPERA_MS = 4000;

export function crearClienteApollo() {
  return new ApolloClient({
    link: new HttpLink({ uri: GRAPHQL_ENDPOINT }),
    cache: new InMemoryCache({ addTypename: false }),
  });
}

export function renderizar(
  ui,
  { initialEntries = ["/"], conApollo = false, store = crearStoreBiblioteca() } = {}
) {
  const cliente = conApollo ? crearClienteApollo() : null;
  const contenidoConApollo = conApollo ? (
    <ApolloProvider client={cliente}>{ui}</ApolloProvider>
  ) : (
    ui
  );

  return render(
    <Provider store={store}>
      <MemoryRouter initialEntries={initialEntries}>
        {contenidoConApollo}
      </MemoryRouter>
    </Provider>
  );
}