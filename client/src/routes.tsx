import Layout from "./components/Layout";
import Home from "./pages/Home";
import type { RouteObject } from "react-router";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard/Dashboard";
import BoardList from "./pages/Dashboard/BoardList";

const routes: RouteObject[] = [
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <Home /> },
      { path: 'login', element: <Login /> },
      { path: 'dashboard',
        element: <Dashboard />,
        children: [
          {
            path: 'boards',
            element: <BoardList />,
          }
        ]
      },
    ],
  },
];

export default routes;