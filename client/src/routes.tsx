import Layout from "./components/Layout";
import Home from "./pages/Home";
import type { RouteObject } from "react-router";
import Login from "./pages/Login";

const routes: RouteObject[] = [
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <Home /> },
      { path: 'login', element: <Login /> },
      { path: 'dashboard', element: <div>dashboard page</div>},
    ],
  },
];

export default routes;