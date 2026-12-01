import Layout from "./components/Layout";
import Home from "./pages/Home";
import type { RouteObject } from "react-router";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";

const routes: RouteObject[] = [
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <Home /> },
      { path: 'login', element: <Login /> },
      { path: 'dashboard', element: <Dashboard />},
    ],
  },
];

export default routes;