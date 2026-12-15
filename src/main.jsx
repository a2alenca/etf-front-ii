import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import { BrowserRouter } from "react-router";
import { ApolloProvider } from "@apollo/client/react";
import { apolloClient } from "./graphql/client";
import { store } from "./store";
import App from "./App";
import "./index.css";

async function iniciarApp() {
  // El backend es 100% mock (MSW): se activa en desarrollo y también en la
  // versión publicada, respetando la subruta de GitHub Pages.
  const { worker } = await import("./mocks/browser");
  await worker.start({
    onUnhandledRequest: "bypass",
    serviceWorker: { url: `${import.meta.env.BASE_URL}mockServiceWorker.js` },
  });

  createRoot(document.getElementById("root")).render(
    <StrictMode>
      <Provider store={store}>
        <ApolloProvider client={apolloClient}>
          <BrowserRouter basename={import.meta.env.BASE_URL}>
            <App />
          </BrowserRouter>
        </ApolloProvider>
      </Provider>
    </StrictMode>
  );
}

iniciarApp();