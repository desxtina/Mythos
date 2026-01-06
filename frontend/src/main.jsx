import React from "react";
import ReactDOM from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import "./index.css";

import AppLayout from "./layouts/AppLayout";
import Home from "./pages/Home";
import MythologiesList from "./pages/MythologiesList";
import MythologyDetail from "./pages/MythologyDetail";
import CategoryBrowse from "./pages/CategoryBrowse";
import ArticleDetail from "./pages/ArticleDetail";
import NotFound from "./pages/NotFound";

const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      { path: "/", element: <Home /> },
      { path: "/mythologies", element: <MythologiesList /> },
      { path: "/m/:mythSlug", element: <MythologyDetail /> },
      // Nested categories: everything after /c/ captured into "*"
      { path: "/m/:mythSlug/c/*", element: <CategoryBrowse /> },
      { path: "/m/:mythSlug/a/:articleSlug", element: <ArticleDetail /> },
      { path: "*", element: <NotFound /> },
    ],
  },
]);

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>
);
