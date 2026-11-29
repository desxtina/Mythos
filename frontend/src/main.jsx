import React from "react";
import ReactDOM from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { AuthProvider } from "./auth/AuthContext";
import "./index.css";

import AppLayout from "./layouts/AppLayout";
import Home from "./pages/Home";
import MythologiesList from "./pages/MythologiesList";
import MythologyDetail from "./pages/MythologyDetail";
import CategoryBrowse from "./pages/CategoryBrowse";
import ArticleDetail from "./pages/ArticleDetail";
import NotFound from "./pages/NotFound";

// NEW: auth pages
import SignIn from "./pages/SignIn";
import SignUp from "./pages/SignUp";
import Profile from "./pages/Profile";
import ThreadPage from "./pages/ThreadPage";
import RouteGuard from "./components/RouteGuard";

const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      { path: "/", element: <Home /> },
      { path: "/mythologies", element: <MythologiesList /> },
      { path: "/m/:mythSlug", element: <MythologyDetail /> },
      // Nested categories: everything after /c/ captured into "*"
      { path: "/m/:mythSlug/c/*", element: <CategoryBrowse /> },
      { path: "/m/:mythSlug/a/:articleSlug", element: <RouteGuard><ArticleDetail /></RouteGuard> },

      // NEW: auth routes (kept inside AppLayout, same structure)
      { path: "/login", element: <SignIn /> },
      { path: "/signup", element: <SignUp /> },
      { path: "/profile", element: <RouteGuard><Profile /></RouteGuard> },

      { path: "/threads/:threadID", element: <RouteGuard><ThreadPage /></RouteGuard> },

      { path: "*", element: <NotFound /> },
    ],
  },
]);

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  </React.StrictMode>
);
