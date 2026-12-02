import Layout from "./components/Layout";
import Home from "./pages/Home";
import type { RouteObject } from "react-router";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard/Dashboard";
import BoardList from "./pages/Dashboard/BoardList";
import BoardPage from "./pages/Dashboard/BoardPage";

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
            // No element: a route without one just renders <Outlet />,
            // so exactly one of its children fills Dashboard's <Outlet />
            path: 'boards',
            children: [
              { index: true, element: <BoardList /> },      // /dashboard/boards
              { path: ':id', element: <BoardPage /> },      // /dashboard/boards/:id
            ],
          }
        ]
      },
    ],
  },
];

export default routes;