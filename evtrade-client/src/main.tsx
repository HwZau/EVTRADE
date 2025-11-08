import React from 'react';
import { createRoot } from 'react-dom/client';
import { 
  createBrowserRouter,
  RouterProvider,
  createRoutesFromElements,
  Route
} from 'react-router-dom';

import './styles/index.css';
import App from './App';

const rootElement = document.getElementById('root');
if (rootElement) {
  const root = createRoot(rootElement);
    const router = createBrowserRouter([
      {
        path: "*",
        element: <App />
      }
    ], {
      future: {
        v7_relativeSplatPath: true
      }
    });

  root.render(
    <React.StrictMode>
        <RouterProvider router={router} />
    </React.StrictMode>
  );
} else {
  // Fallback: if the root element is not present, log for debugging.
  // This avoids using the non-null assertion operator and is safer.
  // In a real app, consider creating the element or handling server-side rendering case.
  // eslint-disable-next-line no-console
  console.warn('Root element not found: skipping render');
}
